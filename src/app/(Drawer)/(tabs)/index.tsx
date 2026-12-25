import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { articles, calculerTTC } from "../../../data/articles";
import { usePanier } from "../../../store/panierStore";

export default function Accueil() {
  const ajouter = usePanier((state: any) => state.ajouter);
  const articlesPanier = usePanier((state: any) => state.articles);

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 30 }}>
      <Text style={styles.titre}>Catalogue EMSI</Text>

      <Pressable
        style={styles.boutonScanner}
        onPress={() => router.push("/scanner")}
      >
        <Ionicons name="qr-code-outline" size={20} color="white" />
        <Text style={styles.texteBouton}>Scanner un QR code</Text>
      </Pressable>

      {articles.map((a: any) => {
        const id = a.id ?? a.code;
        const itemPanier = articlesPanier.find(
          (p: any) => (p.id ?? p.code) === id
        );
        const qteDansPanier = itemPanier ? itemPanier.quantite : 0;
        const stockInitial = a.stock ?? a.quantite ?? 10;
        const stockDispo = Math.max(0, stockInitial - qteDansPanier);
        const estEpuise = stockDispo <= 0;

        return (
          <Pressable
            key={a.code}
            onPress={() =>
              router.push({
                pathname: "/details",
                params: { code: a.code },
              })
            }
            style={styles.carte}
          >
            <View style={styles.enteteCarte}>
              <Text style={styles.nom}>{a.nom}</Text>
              <View
                style={[
                  styles.badgeStock,
                  { backgroundColor: estEpuise ? "#FEE2E2" : "#DCFCE7" },
                ]}
              >
                <Text
                  style={[
                    styles.stock,
                    { color: estEpuise ? "#DC2626" : "#16A34A" },
                  ]}
                >
                  {estEpuise ? "Rupture de stock" : `En stock : ${stockDispo}`}
                </Text>
              </View>
            </View>

            <Text style={styles.sousTitre}>
              {a.famille} — {a.gamme}
            </Text>
            <Text style={styles.prix}>
              {(a.prix ?? calculerTTC(a)).toFixed(2)} DH
            </Text>

            <Pressable
              disabled={estEpuise}
              style={[styles.boutonAjouter, estEpuise && styles.boutonGrise]}
              onPress={(e) => {
                e.stopPropagation?.();
                ajouter(a);
              }}
            >
              <Ionicons name="cart-outline" size={18} color="white" />
              <Text style={styles.texteBouton}>
                {estEpuise ? "Indisponible (0)" : "Ajouter au panier"}
              </Text>
            </Pressable>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F3F6FA",
    padding: 15,
  },

  titre: {
    fontSize: 25,
    fontWeight: "bold",
    color: "#172B4D",
    marginBottom: 14,
  },

  boutonScanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#0F172A",
    padding: 13,
    borderRadius: 10,
    marginBottom: 16,
  },

  carte: {
    backgroundColor: "white",
    padding: 15,
    marginBottom: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },

  enteteCarte: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
    marginBottom: 6,
  },

  nom: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#172B4D",
    flex: 1,
  },

  sousTitre: {
    color: "#64748B",
    fontSize: 14,
  },

  prix: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#1D4ED8",
    marginTop: 6,
  },

  badgeStock: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },

  stock: {
    fontSize: 12,
    fontWeight: "700",
  },

  boutonAjouter: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 6,
    backgroundColor: "#1D4ED8",
    padding: 11,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 12,
  },

  boutonGrise: {
    backgroundColor: "#94A3B8",
    opacity: 0.7,
  },

  texteBouton: {
    color: "white",
    fontWeight: "bold",
  },
});
