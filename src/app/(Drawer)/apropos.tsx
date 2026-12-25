import { StyleSheet, Text, View } from "react-native";

export default function APropos() {
  return (
    <View style={styles.container}>
      <Text style={styles.titre}>À propos</Text>

      <View style={styles.carte}>
        <Text style={styles.appNom}>Catalogue EMSI</Text>
        <Text style={styles.description}>
          Application mobile de gestion du catalogue d'articles et des clients.
        </Text>
        <Text style={styles.version}>Version 1.0.0</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#F3F6FA",
  },
  titre: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#172B4D",
    marginBottom: 20,
  },
  carte: {
    backgroundColor: "white",
    padding: 20,
    borderRadius: 10,
  },
  appNom: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#1D4ED8",
    marginBottom: 10,
  },
  description: {
    fontSize: 16,
    color: "#334155",
    lineHeight: 24,
    marginBottom: 15,
  },
  version: {
    fontSize: 14,
    color: "#64748B",
  },
});
