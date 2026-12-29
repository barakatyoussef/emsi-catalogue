import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { chargerClients } from "../../../services/syncService";

export default function ClientsScreen() {
  const [listeClients, setListeClients] = useState<any[]>([]);
  const [source, setSource] = useState<"supabase" | "sqlite" | null>(null);
  const [erreurSync, setErreurSync] = useState<string | null>(null);
  const [chargement, setChargement] = useState(true);
  const [rafraichissement, setRafraichissement] = useState(false);

  const synchroniser = useCallback(async (estRefresh = false) => {
    if (estRefresh) setRafraichissement(true);
    try {
      const { data, source: src, erreur } = await chargerClients();
      setListeClients(data);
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

  if (chargement) {
    return (
      <View style={styles.centre}>
        <ActivityIndicator size="large" color="#1D4ED8" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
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
            ? "Clients synchronisés (Supabase)"
            : "Mode hors-ligne (Cache SQLite)"}
        </Text>
      </View>

      {erreurSync && (
        <Text style={styles.erreurSync}>Cause : {erreurSync}</Text>
      )}

      <FlatList
        data={listeClients}
        keyExtractor={(item) => String(item.id)}
        refreshControl={
          <RefreshControl
            refreshing={rafraichissement}
            onRefresh={() => synchroniser(true)}
            colors={["#1D4ED8"]}
          />
        }
        renderItem={({ item }) => (
          <Pressable
            style={styles.carte}
            onPress={() =>
              router.push({
                pathname: "/detailsClients",
                params: { id: String(item.id) },
              })
            }
          >
            <Text style={styles.nom}>{item.nom}</Text>
            <Text style={styles.info}>Ville : {item.ville ?? "-"}</Text>
            <Text style={styles.info}>Tél. : {item.telephone ?? "-"}</Text>
          </Pressable>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 15, backgroundColor: "#F3F6FA" },
  centre: { flex: 1, justifyContent: "center", alignItems: "center" },
  badgeSource: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 6,
    marginBottom: 8,
  },
  badgeOnline: { backgroundColor: "#DCFCE7" },
  badgeOffline: { backgroundColor: "#FEF3C7" },
  point: { width: 8, height: 8, borderRadius: 4 },
  texteSource: { fontSize: 12, fontWeight: "700" },
  erreurSync: {
    color: "#B45309",
    fontSize: 12,
    marginBottom: 10,
    fontWeight: "600",
  },
  carte: {
    backgroundColor: "white",
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  nom: { fontSize: 17, fontWeight: "bold", color: "#172B4D", marginBottom: 4 },
  info: { fontSize: 14, color: "#475569" },
});
