import * as SQLite from "expo-sqlite";
import { articles as articlesInit } from "../data/articles";
import { clients as clientsInit } from "../data/clients";
import { users as usersInit } from "../data/users";

const db = SQLite.openDatabaseSync("emsi_catalogue.db");

export function initDB() {
  db.execSync(`
    CREATE TABLE IF NOT EXISTS commandes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date TEXT NOT NULL,
      login TEXT,
      total REAL NOT NULL,
      contenu TEXT NOT NULL,
      latitude REAL,
      longitude REAL,
      ville TEXT,
      synced INTEGER DEFAULT 0,
      supabase_id INTEGER
    );

    CREATE TABLE IF NOT EXISTS articles (
      code TEXT PRIMARY KEY,
      nom TEXT NOT NULL,
      famille TEXT,
      gamme TEXT,
      marque TEXT,
      prixHT REAL NOT NULL,
      tva REAL NOT NULL,
      stock INTEGER NOT NULL,
      seuilAlerte INTEGER,
      unite TEXT,
      description TEXT,
      actif INTEGER DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS clients (
      id INTEGER PRIMARY KEY,
      nom TEXT NOT NULL,
      ville TEXT,
      telephone TEXT
    );

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY,
      nom TEXT NOT NULL,
      login TEXT NOT NULL UNIQUE,
      password TEXT NOT NULL
    );
  `);

  // Migrations douces si la table commandes existait déjà
  try { db.execSync("ALTER TABLE commandes ADD COLUMN latitude REAL;"); } catch {}
  try { db.execSync("ALTER TABLE commandes ADD COLUMN longitude REAL;"); } catch {}
  try { db.execSync("ALTER TABLE commandes ADD COLUMN ville TEXT;"); } catch {}
  try { db.execSync("ALTER TABLE commandes ADD COLUMN login TEXT;"); } catch {}
  try { db.execSync("ALTER TABLE commandes ADD COLUMN synced INTEGER DEFAULT 0;"); } catch {}
  try { db.execSync("ALTER TABLE commandes ADD COLUMN supabase_id INTEGER;"); } catch {}

  const nbArticles = db.getFirstSync("SELECT COUNT(*) AS count FROM articles;")?.count ?? 0;
  if (nbArticles === 0) remplacerArticlesLocal(articlesInit);

  const nbClients = db.getFirstSync("SELECT COUNT(*) AS count FROM clients;")?.count ?? 0;
  if (nbClients === 0) remplacerClientsLocal(clientsInit);

  const nbUsers = db.getFirstSync("SELECT COUNT(*) AS count FROM users;")?.count ?? 0;
  if (nbUsers === 0) remplacerUsersLocal(usersInit);
}

// ==================== ARTICLES ====================
export function remplacerArticlesLocal(liste) {
  if (!Array.isArray(liste) || liste.length === 0) return;
  db.withTransactionSync(() => {
    db.runSync("DELETE FROM articles;");
    for (const a of liste) {
      db.runSync(
        `INSERT INTO articles
          (code, nom, famille, gamme, marque, prixHT, tva, stock, seuilAlerte, unite, description, actif)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
        [
          a.code,
          a.nom,
          a.famille ?? null,
          a.gamme ?? null,
          a.marque ?? null,
          Number(a.prixHT ?? 0),
          Number(a.tva ?? 20),
          Number(a.stock ?? 0),
          a.seuilAlerte != null ? Number(a.seuilAlerte) : null,
          a.unite ?? "U",
          a.description ?? null,
          a.actif === false || a.actif === 0 ? 0 : 1,
        ]
      );
    }
  });
}

export function getArticlesLocal() {
  const rows = db.getAllSync("SELECT * FROM articles ORDER BY code ASC;");
  return rows.map((r) => ({
    ...r,
    prixHT: Number(r.prixHT),
    tva: Number(r.tva),
    stock: Number(r.stock),
    seuilAlerte: r.seuilAlerte != null ? Number(r.seuilAlerte) : null,
    actif: Boolean(r.actif),
  }));
}

// ==================== CLIENTS ====================
export function remplacerClientsLocal(liste) {
  if (!Array.isArray(liste) || liste.length === 0) return;
  db.withTransactionSync(() => {
    db.runSync("DELETE FROM clients;");
    for (const c of liste) {
      db.runSync(
        "INSERT INTO clients (id, nom, ville, telephone) VALUES (?, ?, ?, ?);",
        [c.id, c.nom, c.ville ?? null, c.telephone ?? null]
      );
    }
  });
}

export function getClientsLocal() {
  return db.getAllSync("SELECT * FROM clients ORDER BY id ASC;");
}

// ==================== USERS ====================
export function remplacerUsersLocal(liste) {
  if (!Array.isArray(liste) || liste.length === 0) return;
  db.withTransactionSync(() => {
    db.runSync("DELETE FROM users;");
    for (const u of liste) {
      db.runSync(
        "INSERT INTO users (id, nom, login, password) VALUES (?, ?, ?, ?);",
        [u.id, u.nom, u.login, u.password]
      );
    }
  });
}

export function getUsersLocal() {
  return db.getAllSync("SELECT * FROM users ORDER BY id ASC;");
}

// ==================== COMMANDES (Double approche) ====================
export function sauvegarderCommande(
  articles,
  total,
  latitude = null,
  longitude = null,
  ville = null,
  login = null
) {
  const date = new Date().toISOString();
  const contenu = JSON.stringify(articles);

  const res = db.runSync(
    `INSERT INTO commandes (date, login, total, contenu, latitude, longitude, ville, synced, supabase_id)
     VALUES (?, ?, ?, ?, ?, ?, ?, 0, NULL);`,
    [date, login, total, contenu, latitude, longitude, ville]
  );

  return {
    id: res.lastInsertRowId,
    date,
    login,
    total,
    contenu: articles,
    latitude,
    longitude,
    ville,
    synced: 0,
    supabase_id: null,
  };
}

export function marquerCommandeSynchronisee(localId, supabaseId) {
  db.runSync(
    "UPDATE commandes SET synced = 1, supabase_id = ? WHERE id = ?;",
    [supabaseId, localId]
  );
}

export function getCommandesNonSynchronisees() {
  const rows = db.getAllSync(
    "SELECT * FROM commandes WHERE synced = 0 OR synced IS NULL ORDER BY id ASC;"
  );
  return rows.map((row) => ({
    ...row,
    contenu: row.contenu ? JSON.parse(row.contenu) : [],
  }));
}

export function fusionnerCommandesSupabase(listeSupabase) {
  if (!Array.isArray(listeSupabase)) return;
  db.withTransactionSync(() => {
    // On garde uniquement les commandes locales non encore envoyées (synced = 0)
    db.runSync("DELETE FROM commandes WHERE synced = 1;");
    for (const c of listeSupabase) {
      const contenuStr =
        typeof c.contenu === "string" ? c.contenu : JSON.stringify(c.contenu ?? []);
      db.runSync(
        `INSERT INTO commandes (date, login, total, contenu, latitude, longitude, ville, synced, supabase_id)
         VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?);`,
        [
          c.date ?? new Date().toISOString(),
          c.login ?? null,
          Number(c.total ?? 0),
          contenuStr,
          c.latitude != null ? Number(c.latitude) : null,
          c.longitude != null ? Number(c.longitude) : null,
          c.ville ?? null,
          c.id,
        ]
      );
    }
  });
}

export function getCommandes() {
  const rows = db.getAllSync("SELECT * FROM commandes ORDER BY id DESC;");
  return rows.map((row) => ({
    ...row,
    contenu: row.contenu ? JSON.parse(row.contenu) : [],
  }));
}

export function supprimerCommande(id) {
  db.runSync("DELETE FROM commandes WHERE id = ?;", [id]);
}

initDB();
