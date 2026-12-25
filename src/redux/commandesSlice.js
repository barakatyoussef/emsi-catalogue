import { createSlice } from "@reduxjs/toolkit";

const commandesSlice = createSlice({
  // 1. Préfixe dial les actions ("commandes/ajouterCommande")
  name: "commandes",

  // 2. L'état de départ : liste khawya
  initialState: {
    liste: [],
  },

  // 3. Les reducers : l-9awa3id li kat-beddel l'état
  reducers: {
    // Enregistrer commande jdida f l-lowel dial la liste
    ajouterCommande: (state, action) => {
      state.liste.unshift(action.payload);
    },

    // Supprimer commande wa7da b id dialha
    supprimerCommande: (state, action) => {
      state.liste = state.liste.filter((c) => c.id !== action.payload);
    },

    // Supprimer ga3 les commandes dial utilisateur wa7ed (payload = login)
    viderHistorique: (state, action) => {
      state.liste = state.liste.filter((c) => c.login !== action.payload);
    },

    viderPanier: (state) => {
    state.liste = []; 
  },
  },
});

// 4. Les actions (pour les écrans)
export const { ajouterCommande, supprimerCommande, viderHistorique } =
  commandesSlice.actions;

// 5. Le reducer (pour le store)
export default commandesSlice.reducer;
