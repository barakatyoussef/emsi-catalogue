import {
  supabase,
  supabaseAnonKey,
  supabaseConfigure,
  supabaseUrl,
} from "../lib/supabase";
import {
  getArticlesLocal,
  getClientsLocal,
  getUsersLocal,
  remplacerArticlesLocal,
  remplacerClientsLocal,
  remplacerUsersLocal,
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
  if (!supabaseUrl) return "EXPO_PUBLIC_SUPABASE_URL vide (vérifie .env.local à la racine + expo start -c)";
  if (!supabaseUrl.startsWith("https://")) return "URL Supabase invalide (doit commencer par https://)";
  if (!supabaseAnonKey) return "EXPO_PUBLIC_SUPABASE_ANON_KEY vide";
  return "Clé Supabase trop courte";
}

// 1. Charger les articles (Supabase -> sinon SQLite)
export async function chargerArticles() {
  if (!supabaseConfigure || !supabase) {
    return {
      data: getArticlesLocal(),
      source: "sqlite",
      erreur: diagnosticConfig(),
    };
  }

  try {
    const { data, error } = await avecTimeout(
      supabase.from("articles").select("*").order("code", { ascending: true })
    );
    if (error) {
      return {
        data: getArticlesLocal(),
        source: "sqlite",
        erreur: "Supabase : " + error.message,
      };
    }
    if (Array.isArray(data) && data.length > 0) {
      remplacerArticlesLocal(data);
      return { data, source: "supabase", erreur: null };
    }
    return {
      data: getArticlesLocal(),
      source: "sqlite",
      erreur: "Table articles vide sur Supabase",
    };
  } catch (e) {
    return {
      data: getArticlesLocal(),
      source: "sqlite",
      erreur: e?.message ?? "Pas de connexion",
    };
  }
}

// 2. Charger les clients (Supabase -> sinon SQLite)
export async function chargerClients() {
  if (!supabaseConfigure || !supabase) {
    return {
      data: getClientsLocal(),
      source: "sqlite",
      erreur: diagnosticConfig(),
    };
  }

  try {
    const { data, error } = await avecTimeout(
      supabase.from("clients").select("*").order("id", { ascending: true })
    );
    if (error) {
      return {
        data: getClientsLocal(),
        source: "sqlite",
        erreur: "Supabase : " + error.message,
      };
    }
    if (Array.isArray(data) && data.length > 0) {
      remplacerClientsLocal(data);
      return { data, source: "supabase", erreur: null };
    }
    return {
      data: getClientsLocal(),
      source: "sqlite",
      erreur: "Table clients vide sur Supabase",
    };
  } catch (e) {
    return {
      data: getClientsLocal(),
      source: "sqlite",
      erreur: e?.message ?? "Pas de connexion",
    };
  }
}

// 3. Vérifier le login (Supabase -> sinon SQLite)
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
    } catch (e) {
      console.log("Mode hors-ligne (login):", e.message);
    }
  }

  if (listeUsers.length === 0) {
    listeUsers = getUsersLocal();
    source = "sqlite";
  }

  const trouve =
    listeUsers.find(
      (u) => u.login === cleanLogin && u.password === password
    ) ?? null;

  return {
    user: trouve ? { id: trouve.id, nom: trouve.nom, login: trouve.login } : null,
    source,
  };
}
