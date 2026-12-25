import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useAuth } from "../../context/AuthContext";
import { articles } from "../../data/articles";
import { clients } from "../../data/clients";

export default function AdminScreen() {
  const { user } = useAuth();
  const articlesEnRupture = articles.filter((a) => a.stock === 0).length;

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.titre}>Espace Administration</Text>
      <Text style={styles.sousTitre}>Connecté en tant que : {user?.nom}</Text>

      <View style={styles.carte}>
        <Text style={styles.statLabel}>Total Articles</Text>
        <Text style={styles.statValeur}>{articles.length}</Text>
      </View>

      <View style={styles.carte}>
        <Text style={styles.statLabel}>Articles en rupture de stock</Text>
        <Text style={[styles.statValeur, { color: "#DC2626" }]}>
          {articlesEnRupture}
        </Text>
      </View>

      <View style={styles.carte}>
        <Text style={styles.statLabel}>Total Clients</Text>
        <Text style={styles.statValeur}>{clients.length}</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F3F6FA", padding: 20 },
  titre: { fontSize: 24, fontWeight: "bold", color: "#172B4D", marginBottom: 5 },
  sousTitre: { fontSize: 15, color: "#475569", marginBottom: 20 },
  carte: {
    backgroundColor: "white",
    padding: 20,
    borderRadius: 10,
    marginBottom: 15,
  },
  statLabel: { fontSize: 15, color: "#64748B", marginBottom: 5 },
  statValeur: { fontSize: 28, fontWeight: "bold", color: "#1D4ED8" },
});
