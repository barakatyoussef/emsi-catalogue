import { Ionicons } from "@expo/vector-icons";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { calculerTTC, getEtatStock } from "../../../data/articles";
import { chargerArticles } from "../../../services/syncService";
import { usePanier } from "../../../store/panierStore";

export default function ArticlesScreen() {
  const [listeArticles, setListeArticles] = useState<any[]>([]);
  const [source, setSource] = useState<"supabase" | "sqlite" | null>(null);
  const [erreurSync, setErreurSync] = useState<string | null>(null);
  const [chargement, setChargement] = useState(true);
  const [rafraichissement, setRafraichissement] = useState(false);
  const [recherche, setRecherche] = useState("");
  const [familleActive, setFamilleActive] = useState("Tous");

  const ajouter = usePanier((state: any) => state.ajouter);

  const synchroniser = useCallback(async (estRefresh = false) => {
    if (estRefresh) setRafraichissement(true);
    try {
      const { data, source: src, erreur } = await chargerArticles();
      setListeArticles(data);
      setSource(src as "supabase" | "sqlite");
      setErreurSync(erreur ?? null);
    } finally {
      setChargement(false);
      setRafraichissement(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      synchroniser(false);
    }, [synchroniser])
  );

  const familles = [
    "Tous",
    ...Array.from(new Set(listeArticles.map((a) => a.famille).filter(Boolean))),
  ];

  const articlesFiltres = listeArticles.filter((a) => {
    const matchFamille =
      familleActive === "Tous" || a.famille === familleActive;
    const q = recherche.trim().toLowerCase();
    const matchRecherche =
      q === "" ||
      a.nom?.toLowerCase().includes(q) ||
      a.code?.toLowerCase().includes(q) ||
      a.marque?.toLowerCase().includes(q);
    return matchFamille && matchRecherche;
  });

  if (chargement) {
    return (
      <View style={styles.centre}>
        <ActivityIndicator size="large" color="#1D4ED8" />
        <Text style={styles.texteChargement}>Chargement du catalogue...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <View
          style={[
            styles.badgeSource,
            source === "supabase" ? styles.badgeOnline : styles.badgeOffline,
          ]}
        >
          <View
            style={[
              styles.point,
              { backgroundColor: source === "supabase" ? "#16A34A" : "#D97706" },
            ]}
          />
          <Text
            style={[
              styles.texteSource,
              { color: source === "supabase" ? "#15803D" : "#B45309" },
            ]}
          >
            {source === "supabase"
              ? "En ligne (Supabase)"
              : "Hors-ligne (Cache SQLite)"}
          </Text>
        </View>

        <Pressable
          style={styles.boutonScanner}
          onPress={() => router.push("/scanner")}
        >
          <Ionicons name="qr-code-outline" size={18} color="white" />
          <Text style={styles.texteScanner}>Scanner</Text>
        </Pressable>
      </View>

      {erreurSync && (
        <Text style={styles.erreurSync}>Cause : {erreurSync}</Text>
      )}

      <TextInput
        style={styles.input}
        placeholder="Rechercher par nom, code ou marque..."
        value={recherche}
        onChangeText={setRecherche}
      />

      <View style={{ marginBottom: 10 }}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.filtresRow}>
            {familles.map((f) => {
              const actif = familleActive === f;
              return (
                <Pressable
                  key={f}
                  style={[styles.chip, actif && styles.chipActif]}
                  onPress={() => setFamilleActive(f)}
                >
                  <Text
                    style={[styles.chipTexte, actif && styles.chipTexteActif]}
                  >
                    {f}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </ScrollView>
      </View>

      <FlatList
        data={articlesFiltres}
        keyExtractor={(item) => String(item.code)}
        refreshControl={
          <RefreshControl
            refreshing={rafraichissement}
            onRefresh={() => synchroniser(true)}
            colors={["#1D4ED8"]}
          />
        }
        ListEmptyComponent={
          <Text style={styles.vide}>Aucun article trouvé.</Text>
        }
        renderItem={({ item }) => {
          const prixTTC = calculerTTC(item);
          const etat = getEtatStock(item);
          const estRupture = item.stock === 0;

          const couleurStock =
            etat === "Rupture"
              ? "#DC2626"
              : etat === "Stock faible"
              ? "#D97706"
              : "#16A34A";

          return (
            <View style={styles.carte}>
              <View style={styles.carteHeader}>
                <Text style={styles.nom}>{item.nom}</Text>
                <Text style={[styles.stock, { color: couleurStock }]}>
                  {etat} ({item.stock})
                </Text>
              </View>

              <Text style={styles.meta}>
                {item.code} • {item.marque} • {item.famille}
              </Text>

              <Text style={styles.prix}>{prixTTC.toFixed(2)} DH TTC</Text>

              <View style={styles.actions}>
                <Pressable
                  style={styles.boutonDetails}
                  onPress={() =>
                    router.push({
                      pathname: "/details",
                      params: { code: item.code },
                    })
                  }
                >
                  <Text style={styles.texteDetails}>Détails</Text>
                </Pressable>

                <Pressable
                  disabled={estRupture}
                  style={[
                    styles.boutonAjouter,
                    estRupture && styles.boutonGrise,
                  ]}
                  onPress={() => ajouter(item)}
                >
                  <Text style={styles.texteAjouter}>
                    {estRupture ? "Indisponible" : "+ Panier"}
                  </Text>
                </Pressable>
              </View>
            </View>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 14, backgroundColor: "#F3F6FA" },
  centre: { flex: 1, justifyContent: "center", alignItems: "center", gap: 10 },
  texteChargement: { color: "#475569", fontSize: 15 },
  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  badgeSource: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 6,
  },
  badgeOnline: { backgroundColor: "#DCFCE7" },
  badgeOffline: { backgroundColor: "#FEF3C7" },
  point: { width: 8, height: 8, borderRadius: 4 },
  texteSource: { fontSize: 12, fontWeight: "700" },
  erreurSync: {
    color: "#B45309",
    fontSize: 12,
    marginBottom: 8,
    fontWeight: "600",
  },
  boutonScanner: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#172B4D",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 6,
  },
  texteScanner: { color: "white", fontWeight: "bold", fontSize: 13 },
  input: {
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 8,
    padding: 10,
    marginBottom: 10,
  },
  filtresRow: { flexDirection: "row", gap: 8 },
  chip: {
    backgroundColor: "white",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#CBD5E1",
  },
  chipActif: { backgroundColor: "#1D4ED8", borderColor: "#1D4ED8" },
  chipTexte: { color: "#334155", fontSize: 13, fontWeight: "600" },
  chipTexteActif: { color: "white" },
  vide: { textAlign: "center", color: "#64748B", marginTop: 30 },
  carte: {
    backgroundColor: "white",
    padding: 14,
    borderRadius: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  carteHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },
  nom: { fontSize: 16, fontWeight: "bold", color: "#172B4D", flex: 1 },
  stock: { fontSize: 12, fontWeight: "700" },
  meta: { fontSize: 13, color: "#64748B", marginTop: 4 },
  prix: { fontSize: 16, fontWeight: "bold", color: "#1D4ED8", marginTop: 6 },
  actions: { flexDirection: "row", gap: 10, marginTop: 10 },
  boutonDetails: {
    flex: 1,
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#CBD5E1",
    alignItems: "center",
  },
  texteDetails: { color: "#172B4D", fontWeight: "600" },
  boutonAjouter: {
    flex: 1,
    padding: 10,
    borderRadius: 8,
    backgroundColor: "#1D4ED8",
    alignItems: "center",
  },
  boutonGrise: { backgroundColor: "#94A3B8" },
  texteAjouter: { color: "white", fontWeight: "bold" },
});
