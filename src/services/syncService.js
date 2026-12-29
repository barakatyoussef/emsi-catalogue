import {
  supabase,
  supabaseAnonKey,
  supabaseConfigure,
  supabaseUrl,
} from "../lib/supabase";
import {
  fusionnerCommandesSupabase,
  getArticlesLocal,
  getClientsLocal,
  getCommandes,
  getCommandesNonSynchronisees,
  getUsersLocal,
  marquerCommandeSynchronisee,
  remplacerArticlesLocal,
  remplacerClientsLocal,
  remplacerUsersLocal,
  sauvegarderCommande,
  supprimerCommande,
} from "../db/database";

function avecTimeout(promesse, ms = 10000) {
  return Promise.race([
    promesse,
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error("Timeout réseau (10s)")), ms)
    ),
  ]);
}

function diagnosticConfig() {
  if (!supabaseUrl) return "EXPO_PUBLIC_SUPABASE_URL vide (.env.local)";
  if (!supabaseUrl.startsWith("https://")) return "URL Supabase invalide";
  if (!supabaseAnonKey) return "EXPO_PUBLIC_SUPABASE_ANON_KEY vide";
  return "Clé Supabase trop courte";
}

// ==================== 1. ARTICLES (Read-only) ====================
export async function chargerArticles() {
  if (!supabaseConfigure || !supabase) {
    return { data: getArticlesLocal(), source: "sqlite", erreur: diagnosticConfig() };
  }
  try {
    const { data, error } = await avecTimeout(
      supabase.from("articles").select("*").order("code", { ascending: true })
    );
    if (error) {
      return { data: getArticlesLocal(), source: "sqlite", erreur: "Supabase : " + error.message };
    }
    if (Array.isArray(data) && data.length > 0) {
      remplacerArticlesLocal(data);
      return { data, source: "supabase", erreur: null };
    }
    return { data: getArticlesLocal(), source: "sqlite", erreur: "Table articles vide" };
  } catch (e) {
    return { data: getArticlesLocal(), source: "sqlite", erreur: e?.message ?? "Hors-ligne" };
  }
}

// ==================== 2. CLIENTS (CRUD complet) ====================
export async function chargerClients() {
  if (!supabaseConfigure || !supabase) {
    return { data: getClientsLocal(), source: "sqlite", erreur: diagnosticConfig() };
  }
  try {
    const { data, error } = await avecTimeout(
      supabase.from("clients").select("*").order("id", { ascending: true })
    );
    if (error) {
      return { data: getClientsLocal(), source: "sqlite", erreur: "Supabase : " + error.message };
    }
    if (Array.isArray(data)) {
      remplacerClientsLocal(data);
      return { data, source: "supabase", erreur: null };
    }
  } catch (e) {
    return { data: getClientsLocal(), source: "sqlite", erreur: e?.message ?? "Hors-ligne" };
  }
  return { data: getClientsLocal(), source: "sqlite", erreur: null };
}

export async function ajouterClientHybride({ nom, ville, telephone }) {
  if (supabaseConfigure && supabase) {
    const { error } = await avecTimeout(
      supabase.from("clients").insert([{ nom, ville, telephone }])
    );
    if (error) throw new Error(error.message);
    return chargerClients();
  }
  throw new Error("Connexion requise pour ajouter un client");
}

export async function modifierClientHybride(id, { nom, ville, telephone }) {
  if (supabaseConfigure && supabase) {
    const { error } = await avecTimeout(
      supabase.from("clients").update({ nom, ville, telephone }).eq("id", id)
    );
    if (error) throw new Error(error.message);
    return chargerClients();
  }
  throw new Error("Connexion requise pour modifier un client");
}

export async function supprimerClientHybride(id) {
  if (supabaseConfigure && supabase) {
    const { error } = await avecTimeout(
      supabase.from("clients").delete().eq("id", id)
    );
    if (error) throw new Error(error.message);
    return chargerClients();
  }
  throw new Error("Connexion requise pour supprimer un client");
}

// ==================== 3. USERS / LOGIN (Read-only) ====================
export async function verifierLoginHybride(login, password) {
  const cleanLogin = login.trim();
  let listeUsers = [];
  let source = "sqlite";

  if (supabaseConfigure && supabase) {
    try {
      const { data, error } = await avecTimeout(
        supabase.from("users").select("id, nom, login, password")
      );
      if (!error && Array.isArray(data) && data.length > 0) {
        remplacerUsersLocal(data);
        listeUsers = data;
        source = "supabase";
      }
    } catch {}
  }

  if (listeUsers.length === 0) {
    listeUsers = getUsersLocal();
    source = "sqlite";
  }

  const trouve =
    listeUsers.find((u) => u.login === cleanLogin && u.password === password) ?? null;

  return {
    user: trouve ? { id: trouve.id, nom: trouve.nom, login: trouve.login } : null,
    source,
  };
}

// ==================== 4. COMMANDES (Double approche SQLite + Supabase) ====================
export async function enregistrerCommandeHybride({
  articles,
  total,
  latitude = null,
  longitude = null,
  ville = null,
  login = null,
}) {
  // 1. Toujours sauvegarder immédiatement en local SQLite (garanti hors-ligne)
  const locale = sauvegarderCommande(
    articles,
    total,
    latitude,
    longitude,
    ville,
    login
  );

  // 2. Tenter l'envoi simultané vers Supabase
  if (supabaseConfigure && supabase) {
    try {
      const { data, error } = await avecTimeout(
        supabase
          .from("commandes")
          .insert([
            {
              date: locale.date,
              login,
              total,
              contenu: articles,
              latitude,
              longitude,
              ville,
            },
          ])
          .select("id")
          .single()
      );

      if (!error && data?.id) {
        marquerCommandeSynchronisee(locale.id, data.id);
        return {
          commande: { ...locale, synced: 1, supabase_id: data.id },
          mode: "double", // SQLite + Supabase
        };
      }
    } catch (e) {
      console.log("Commande gardée en SQLite (hors-ligne):", e.message);
    }
  }

  return {
    commande: locale,
    mode: "sqlite_only", // Sera envoyée dès le retour de la connexion
  };
}

export async function synchroniserCommandes() {
  if (!supabaseConfigure || !supabase) {
    return { data: getCommandes(), source: "sqlite", nbEnvoyees: 0 };
  }

  let nbEnvoyees = 0;

  try {
    // 1. Pousser d'abord les commandes locales en attente (synced = 0) vers Supabase
    const enAttente = getCommandesNonSynchronisees();
    for (const cmd of enAttente) {
      const { data, error } = await avecTimeout(
        supabase
          .from("commandes")
          .insert([
            {
              date: cmd.date,
              login: cmd.login ?? null,
              total: cmd.total,
              contenu: cmd.contenu,
              latitude: cmd.latitude,
              longitude: cmd.longitude,
              ville: cmd.ville,
            },
          ])
          .select("id")
          .single()
      );

      if (!error && data?.id) {
        marquerCommandeSynchronisee(cmd.id, data.id);
        nbEnvoyees++;
      }
    }

    // 2. Récupérer toutes les commandes depuis Supabase et mettre à jour SQLite
    const { data: distantes, error: errFetch } = await avecTimeout(
      supabase.from("commandes").select("*").order("id", { ascending: false })
    );

    if (!errFetch && Array.isArray(distantes)) {
      fusionnerCommandesSupabase(distantes);
      return { data: getCommandes(), source: "supabase", nbEnvoyees };
    }
  } catch (e) {
    console.log("Sync commandes hors-ligne:", e.message);
  }

  return { data: getCommandes(), source: "sqlite", nbEnvoyees };
}

export async function supprimerCommandeHybride(localId, supabaseId = null) {
  // 1. Supprimer de SQLite
  supprimerCommande(localId);

  // 2. Supprimer de Supabase si elle y était synchronisée
  if (supabaseId && supabaseConfigure && supabase) {
    try {
      await avecTimeout(
        supabase.from("commandes").delete().eq("id", supabaseId)
      );
    } catch {}
  }
}
