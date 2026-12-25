import * as SQLite from "expo-sqlite";

const db = SQLite.openDatabaseSync("emsi_catalogue.db");

export function initDB() {
  db.execSync(`
    CREATE TABLE IF NOT EXISTS commandes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date TEXT NOT NULL,
      total REAL NOT NULL,
      contenu TEXT NOT NULL,
      latitude REAL,
      longitude REAL,
      ville TEXT
    );
  `);

  try {
    db.execSync("ALTER TABLE commandes ADD COLUMN latitude REAL;");
  } catch {}
  try {
    db.execSync("ALTER TABLE commandes ADD COLUMN longitude REAL;");
  } catch {}
  try {
    db.execSync("ALTER TABLE commandes ADD COLUMN ville TEXT;");
  } catch {}
}

initDB();

export function sauvegarderCommande(
  articles,
  total,
  latitude = null,
  longitude = null,
  ville = null
) {
  const date = new Date().toISOString();
  const contenu = JSON.stringify(articles);

  db.runSync(
    "INSERT INTO commandes (date, total, contenu, latitude, longitude, ville) VALUES (?, ?, ?, ?, ?, ?);",
    [date, total, contenu, latitude, longitude, ville]
  );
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
