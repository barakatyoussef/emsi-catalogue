import { createContext, useContext, useState } from "react";
import { verifierLoginHybride } from "../services/syncService";
import { usePanier } from "../store/panierStore";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [sourceAuth, setSourceAuth] = useState(null);

  async function login(identifiant, motDePasse) {
    const { user: trouve, source } = await verifierLoginHybride(
      identifiant,
      motDePasse
    );
    if (!trouve) return false;

    setUser(trouve);
    setSourceAuth(source);
    return true;
  }

  function logout() {
    usePanier.getState().vider();
    setUser(null);
    setSourceAuth(null);
  }

  return (
    <AuthContext.Provider value={{ user, sourceAuth, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
