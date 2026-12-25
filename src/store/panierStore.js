import { Alert } from "react-native";
import { create } from "zustand";
import * as Haptics from "expo-haptics";
import { calculerTTC } from "../data/articles";

const getId = (item) => item.id ?? item.code;
const getPrix = (item) =>
  item.prix ?? (typeof calculerTTC === "function" ? calculerTTC(item) : 0);

export const usePanier = create((set, get) => ({
  articles: [],

  ajouter: (produit) => {
    const id = getId(produit);
    const prix = getPrix(produit);
    const stockMax = produit.stock ?? produit.quantite ?? 10;

    const existant = get().articles.find((a) => getId(a) === id);
    const qteActuelle = existant ? existant.quantite : 0;

    if (stockMax <= 0 || qteActuelle >= stockMax) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert("Stock épuisé", "Quantité maximale atteinte pour ce produit.");
      return;
    }

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    set((state) => {
      const deja = state.articles.find((a) => getId(a) === id);
      if (deja) {
        return {
          articles: state.articles.map((a) =>
            getId(a) === id ? { ...a, quantite: a.quantite + 1 } : a
          ),
        };
      }
      return {
        articles: [
          ...state.articles,
          {
            ...produit,
            id,
            code: produit.code ?? String(id),
            prix,
            stock: stockMax,
            quantite: 1,
          },
        ],
      };
    });
  },

  diminuer: (id) => {
    Haptics.selectionAsync();
    set((state) => ({
      articles: state.articles
        .map((a) => (getId(a) === id ? { ...a, quantite: a.quantite - 1 } : a))
        .filter((a) => a.quantite > 0),
    }));
  },

  retirer: (id) =>
    set((state) => ({
      articles: state.articles.filter((a) => getId(a) !== id),
    })),

  vider: () => set({ articles: [] }),
}));
