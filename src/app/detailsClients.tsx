import { router, useLocalSearchParams } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { clients as clientsFallback } from "../data/clients";
import { getClientsLocal } from "../db/database";

export default function DetailClient() {
  const { id } = useLocalSearchParams();
  const listeLocale = getClientsLocal();
  const sourceClients =
    listeLocale.length > 0 ? listeLocale : clientsFallback;

  const c: any = sourceClients.find((x: any) => String(x.id) === String(id));

  return (
    <View style={styles.container}>
      <View style={styles.carte}>
        <Text style={styles.titre}>{c?.nom ?? "Client introuvable"}</Text>
        <Text style={styles.info}>Ville : {c?.ville ?? "-"}</Text>
        <Text style={styles.info}>Tél. : {c?.telephone ?? "-"}</Text>

        <Pressable style={styles.bouton} onPress={() => router.back()}>
          <Text style={styles.texteBouton}>Retour</Text>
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
    gap: 8,
  },
  titre: { fontSize: 20, fontWeight: "bold", color: "#172B4D", marginBottom: 6 },
  info: { fontSize: 16, color: "#475569" },
  bouton: {
    backgroundColor: "#1D4ED8",
    padding: 13,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 14,
  },
  texteBouton: { color: "white", fontWeight: "bold", fontSize: 15 },
});
