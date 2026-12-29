import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { articles as articlesFallback, calculerTTC } from "../data/articles";
import { getArticlesLocal } from "../db/database";
import { usePanier } from "../store/panierStore";

export default function Details() {
  const { code } = useLocalSearchParams<{ code: string }>();
  const listeLocale = getArticlesLocal();
  const sourceArticles =
    listeLocale.length > 0 ? listeLocale : articlesFallback;

  const article: any = sourceArticles.find((a: any) => a.code === code);

  const ajouter = usePanier((state: any) => state.ajouter);
  const articlesPanier = usePanier((state: any) => state.articles);

  const [quantite, setQuantite] = useState(1);

  if (!article) {
    return (
      <View style={styles.container}>
        <Text style={styles.titre}>Article introuvable</Text>
      </View>
    );
  }

  const id = article.id ?? article.code;
  const itemPanier = articlesPanier.find((p: any) => (p.id ?? p.code) === id);
  const qteDansPanier = itemPanier ? itemPanier.quantite : 0;
  const stockInitial = article.stock ?? article.quantite ?? 10;
  const stockRestant = Math.max(0, stockInitial - qteDansPanier);
  const estEpuise = stockRestant <= 0;

  const prixUnitaire = article.prix ?? calculerTTC(article);
  const total = prixUnitaire * quantite;

  function handleAjouter() {
    const nb = Math.min(quantite, stockRestant);
    for (let i = 0; i < nb; i++) {
      ajouter(article);
    }
    setQuantite(1);
  }

  return (
    <View style={styles.container}>
      <View style={styles.carte}>
        <Text style={styles.titre}>{article.nom}</Text>

        <Text style={styles.info}>Code : {article.code}</Text>
        <Text style={styles.info}>Marque : {article.marque}</Text>
        <Text style={styles.info}>Prix HT : {article.prixHT} MAD</Text>
        <Text style={styles.info}>TVA : {article.tva}%</Text>

        <Text style={styles.prix}>Prix TTC : {prixUnitaire.toFixed(2)} MAD</Text>

        <Text
          style={[
            styles.stock,
            { color: estEpuise ? "#DC2626" : "#16A34A" },
          ]}
        >
          {estEpuise
            ? "Rupture de stock"
            : `Stock disponible : ${stockRestant}`}
        </Text>

        {!estEpuise && (
          <>
            <Text style={styles.quantite}>Quantité : {quantite}</Text>

            <View style={styles.boutons}>
              <Pressable
                style={styles.petitBouton}
                onPress={() => setQuantite(Math.max(1, quantite - 1))}
              >
                <Text style={styles.texteBouton}>-</Text>
              </Pressable>

              <Pressable
                style={styles.petitBouton}
                onPress={() =>
                  setQuantite(Math.min(stockRestant, quantite + 1))
                }
              >
                <Text style={styles.texteBouton}>+</Text>
              </Pressable>
            </View>

            <Text style={styles.total}>Total TTC : {total.toFixed(2)} MAD</Text>
          </>
        )}

        <Pressable
          disabled={estEpuise}
          style={[styles.boutonAjouter, estEpuise && styles.boutonGrise]}
          onPress={handleAjouter}
        >
          <Text style={styles.texteBouton}>
            {estEpuise ? "Rupture de stock" : "Ajouter au panier"}
          </Text>
        </Pressable>

        <Pressable style={styles.boutonRetour} onPress={() => router.back()}>
          <Text style={styles.texteRetour}>Retour au catalogue</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#F3F6FA" },
  carte: {
    backgroundColor: "white",
    padding: 20,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  titre: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#172B4D",
    marginBottom: 14,
  },
  info: { fontSize: 15, color: "#475569", marginBottom: 4 },
  prix: { fontSize: 18, fontWeight: "bold", color: "#1D4ED8", marginTop: 12 },
  stock: { fontSize: 15, fontWeight: "bold", marginTop: 8 },
  quantite: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#172B4D",
    marginTop: 18,
    marginBottom: 10,
  },
  boutons: { flexDirection: "row", gap: 16, marginBottom: 18 },
  petitBouton: {
    backgroundColor: "#1D4ED8",
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
  },
  total: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#16A34A",
    marginBottom: 18,
  },
  boutonAjouter: {
    backgroundColor: "#1D4ED8",
    padding: 14,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 8,
  },
  boutonGrise: { backgroundColor: "#94A3B8", opacity: 0.7 },
  texteBouton: { color: "white", fontWeight: "bold", fontSize: 16 },
  boutonRetour: {
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 10,
    borderWidth: 1,
    borderColor: "#CBD5E1",
  },
  texteRetour: { color: "#172B4D", fontWeight: "600" },
});
