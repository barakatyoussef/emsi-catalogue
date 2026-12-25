import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import {
  FlatList,
  Linking,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { getCommandes, supprimerCommande } from "../../db/database";

export default function CommandesSauvegardees() {
  const [commandes, setCommandes] = useState([]);

  function chargerCommandes() {
    const data = getCommandes();
    setCommandes(data);
  }

  useFocusEffect(
    useCallback(() => {
      chargerCommandes();
    }, [])
  );

  function handleSupprimer(id) {
    supprimerCommande(id);
    chargerCommandes();
  }

  function ouvrirMaps(lat, lng) {
    const url = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
    Linking.openURL(url);
  }

  if (commandes.length === 0) {
    return (
      <View style={styles.vide}>
        <Text style={styles.titreVide}>Aucune commande sauvegardée</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={commandes}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <View style={styles.carte}>
            <Text style={styles.numero}>Commande n° {item.id}</Text>
            <Text style={styles.date}>
              Date : {new Date(item.date).toLocaleString("fr-FR")}
            </Text>

            {item.latitude != null && item.longitude != null ? (
              <TouchableOpacity
                activeOpacity={0.7}
                style={styles.gpsBox}
                onPress={() => ouvrirMaps(item.latitude, item.longitude)}
              >
                <Text style={styles.gpsLien}>
                  Position (X, Y) : {Number(item.latitude).toFixed(5)} ,{" "}
                  {Number(item.longitude).toFixed(5)}
                  {item.ville ? ` — ${item.ville}` : ""} (Ouvrir Google Maps)
                </Text>
              </TouchableOpacity>
            ) : (
              <Text style={styles.gpsVide}>Position (X, Y) : non enregistrée</Text>
            )}

            <View style={styles.articlesBox}>
              {item.contenu.map((art, index) => (
                <Text key={index} style={styles.articleTexte}>
                  • {art.nom} x {art.quantite} ={" "}
                  {(art.prix * art.quantite).toFixed(2)} DH
                </Text>
              ))}
            </View>

            <Text style={styles.total}>
              Total : {Number(item.total).toFixed(2)} DH
            </Text>

            <Pressable
              style={styles.boutonSupprimer}
              onPress={() => handleSupprimer(item.id)}
            >
              <Text style={styles.texteSupprimer}>Supprimer</Text>
            </Pressable>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 15, backgroundColor: "#F3F6FA" },
  vide: { flex: 1, justifyContent: "center", alignItems: "center", padding: 20 },
  titreVide: { fontSize: 18, fontWeight: "bold", color: "#475569" },
  carte: {
    backgroundColor: "white",
    padding: 15,
    borderRadius: 10,
    marginBottom: 12,
    gap: 6,
  },
  numero: { fontSize: 17, fontWeight: "bold", color: "#172B4D" },
  date: { fontSize: 13, color: "#64748B" },
  gpsBox: {
    backgroundColor: "#EFF6FF",
    padding: 8,
    borderRadius: 6,
    marginTop: 4,
  },
  gpsLien: {
    fontSize: 13,
    color: "#1D4ED8",
    fontWeight: "700",
    textDecorationLine: "underline",
  },
  gpsVide: { fontSize: 13, color: "#94A3B8", fontStyle: "italic", marginTop: 2 },
  articlesBox: { marginVertical: 6, paddingLeft: 6 },
  articleTexte: { fontSize: 14, color: "#1E293B", marginBottom: 2 },
  total: { fontSize: 16, fontWeight: "bold", color: "#1D4ED8" },
  boutonSupprimer: {
    backgroundColor: "#DC2626",
    padding: 10,
    borderRadius: 6,
    alignItems: "center",
    marginTop: 6,
  },
  texteSupprimer: { color: "white", fontWeight: "bold" },
});
