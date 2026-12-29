import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Linking,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useFocusEffect } from "expo-router";
import {
  supprimerCommandeHybride,
  synchroniserCommandes,
} from "../../services/syncService";

export default function CommandesSauvegardees() {
  const [commandes, setCommandes] = useState([]);
  const [source, setSource] = useState("sqlite");
  const [chargement, setChargement] = useState(true);
  const [rafraichissement, setRafraichissement] = useState(false);

  const charger = useCallback(async (estRefresh = false) => {
    if (estRefresh) setRafraichissement(true);
    try {
      const { data, source: src, nbEnvoyees } = await synchroniserCommandes();
      setCommandes(data);
      setSource(src);
      if (nbEnvoyees > 0) {
        Alert.alert(
          "Synchronisation réussie",
          `${nbEnvoyees} commande(s) hors-ligne envoyée(s) vers Supabase.`
        );
      }
    } finally {
      setChargement(false);
      setRafraichissement(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      charger(false);
    }, [charger])
  );

  function ouvrirMaps(lat, lng) {
    Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${lat},${lng}`);
  }

  async function handleSupprimer(item) {
    await supprimerCommandeHybride(item.id, item.supabase_id);
    await charger(false);
  }

  if (chargement) {
    return (
      <View style={styles.centre}>
        <ActivityIndicator size="large" color="#1D4ED8" />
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
          <Text
            style={[
              styles.texteSource,
              { color: source === "supabase" ? "#15803D" : "#B45309" },
            ]}
          >
            {source === "supabase"
              ? "Double Sync : Supabase + SQLite"
              : "Hors-ligne : SQLite uniquement"}
          </Text>
        </View>

        <Pressable style={styles.boutonSync} onPress={() => charger(true)}>
          <Text style={styles.texteSync}>Synchroniser</Text>
        </Pressable>
      </View>

      {commandes.length === 0 ? (
        <View style={styles.vide}>
          <Text style={styles.titre}>Aucune commande sauvegardée</Text>
          <Text style={styles.sousTexte}>
            Vos commandes validées s'enregistrent dans SQLite et Supabase.
          </Text>
        </View>
      ) : (
        <FlatList
          data={commandes}
          keyExtractor={(item) => String(item.id)}
          refreshControl={
            <RefreshControl
              refreshing={rafraichissement}
              onRefresh={() => charger(true)}
              colors={["#1D4ED8"]}
            />
          }
          renderItem={({ item }) => {
            const estSync = item.synced === 1;
            return (
              <View style={styles.carte}>
                <View style={styles.carteHeader}>
                  <Text style={styles.titre}>
                    {new Date(item.date).toLocaleString("fr-FR")}
                  </Text>
                  <View
                    style={[
                      styles.etatBadge,
                      { backgroundColor: estSync ? "#DCFCE7" : "#FEF3C7" },
                    ]}
                  >
                    <Text
                      style={{
                        fontSize: 11,
                        fontWeight: "700",
                        color: estSync ? "#15803D" : "#B45309",
                      }}
                    >
                      {estSync ? "Supabase + SQLite" : "SQLite (en attente)"}
                    </Text>
                  </View>
                </View>

                {item.login && (
                  <Text style={styles.client}>Utilisateur : {item.login}</Text>
                )}

                {item.latitude != null && item.longitude != null ? (
                  <TouchableOpacity
                    activeOpacity={0.7}
                    style={styles.gpsBox}
                    onPress={() => ouvrirMaps(item.latitude, item.longitude)}
                  >
                    <Text style={styles.gpsLien}>
                      Position (X, Y) : {Number(item.latitude).toFixed(5)} ,{" "}
                      {Number(item.longitude).toFixed(5)}
                      {item.ville ? ` — ${item.ville}` : ""} (Ouvrir Maps)
                    </Text>
                  </TouchableOpacity>
                ) : (
                  <Text style={styles.gpsVide}>
                    Position (X, Y) : non enregistrée
                  </Text>
                )}

                {Array.isArray(item.contenu) &&
                  item.contenu.map((a, idx) => (
                    <Text key={`${item.id}-${idx}`}>
                      • {a.nom} x {a.quantite} ={" "}
                      {(Number(a.prix) * Number(a.quantite)).toFixed(2)} DH
                    </Text>
                  ))}

                <Text style={styles.total}>
                  Total : {Number(item.total).toFixed(2)} DH
                </Text>

                <Pressable onPress={() => handleSupprimer(item)}>
                  <Text style={styles.supprimer}>Supprimer</Text>
                </Pressable>
              </View>
            );
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 15, backgroundColor: "#F3F6FA" },
  centre: { flex: 1, justifyContent: "center", alignItems: "center" },
  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
    gap: 8,
  },
  badgeSource: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
  },
  badgeOnline: { backgroundColor: "#DCFCE7" },
  badgeOffline: { backgroundColor: "#FEF3C7" },
  texteSource: { fontSize: 12, fontWeight: "700" },
  boutonSync: {
    backgroundColor: "#1D4ED8",
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
  },
  texteSync: { color: "white", fontWeight: "bold", fontSize: 12 },
  vide: { flex: 1, justifyContent: "center", alignItems: "center", padding: 25 },
  sousTexte: { color: "#64748B", textAlign: "center", marginTop: 6 },
  carte: {
    backgroundColor: "white",
    padding: 15,
    borderRadius: 10,
    marginBottom: 12,
    gap: 4,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  carteHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 6,
  },
  titre: { fontSize: 14, fontWeight: "bold", color: "#172B4D" },
  etatBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 12 },
  client: { fontSize: 13, color: "#475569", fontWeight: "600" },
  gpsBox: {
    backgroundColor: "#EFF6FF",
    padding: 8,
    borderRadius: 6,
    marginVertical: 4,
  },
  gpsLien: {
    fontSize: 13,
    color: "#1D4ED8",
    fontWeight: "700",
    textDecorationLine: "underline",
  },
  gpsVide: {
    fontSize: 13,
    color: "#94A3B8",
    fontStyle: "italic",
    marginBottom: 4,
  },
  total: { fontWeight: "bold", color: "#1D4ED8", marginTop: 6 },
  supprimer: { color: "#DC2626", marginTop: 8, fontWeight: "600" },
});
