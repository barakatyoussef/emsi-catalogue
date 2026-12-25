import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { useAuth } from "../../context/AuthContext";
import { supprimerCommande, viderHistorique } from "../../redux/commandesSlice";

export default function Commandes() {
  const toutes = useSelector((state) => state.commandes.liste);
  const dispatch = useDispatch();
  const { user } = useAuth();

  // Filtrer en dehors du sélecteur pour éviter les re-rendus inutiles
  const mesCommandes = toutes.filter((c) => c.login === user?.login);

  if (mesCommandes.length === 0) {
    return (
      <View style={styles.vide}>
        <Text style={styles.titre}>Aucune commande pour le moment</Text>
        <Text style={styles.date}>
          Passez une commande depuis l'onglet Panier.
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={mesCommandes}
        keyExtractor={(c) => String(c.id)}
        renderItem={({ item }) => (
          <View style={styles.carte}>
            <Text style={styles.titre}>Commande du {item.date}</Text>

            {item.latitude !== null &&
            item.longitude !== null &&
            item.latitude !== undefined &&
            item.longitude !== undefined ? (
              <>
                <Text style={styles.gps}>
                  Position (X, Y) : {Number(item.latitude).toFixed(5)} ,{" "}
                  {Number(item.longitude).toFixed(5)}
                </Text>
                {item.ville && (
                  <Text style={styles.ville}>Ville : {item.ville}</Text>
                )}
              </>
            ) : (
              <Text style={styles.gpsVide}>
                Position (X, Y) : non enregistrée
              </Text>
            )}

            {item.articles.map((a) => (
              <Text key={a.id}>
                • {a.nom} x {a.quantite} = {(a.prix * a.quantite).toFixed(2)} DH
              </Text>
            ))}

            <Text style={styles.total}>
              Total : {Number(item.total).toFixed(2)} DH
            </Text>

            <Pressable onPress={() => dispatch(supprimerCommande(item.id))}>
              <Text style={styles.supprimer}>Supprimer cette commande</Text>
            </Pressable>
          </View>
        )}
      />

      <Pressable
        style={styles.bouton}
        onPress={() => dispatch(viderHistorique(user?.login))}
      >
        <Text style={styles.texteBouton}>Vider mon historique</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 15, backgroundColor: "#F3F6FA" },
  vide: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 25,
  },
  carte: {
    backgroundColor: "white",
    padding: 15,
    borderRadius: 8,
    marginBottom: 12,
    gap: 4,
  },
  titre: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#172B4D",
    marginBottom: 4,
  },
  date: { color: "#475569", marginTop: 6, textAlign: "center" },
  gps: {
    fontSize: 13,
    color: "#0F766E",
    fontWeight: "600",
    marginBottom: 2,
  },
  ville: {
    fontSize: 13,
    color: "#0F766E",
    fontWeight: "600",
    marginBottom: 4,
  },
  gpsVide: {
    fontSize: 13,
    color: "#94A3B8",
    fontStyle: "italic",
    marginBottom: 4,
  },
  total: { fontWeight: "bold", color: "#1D4ED8", marginTop: 6 },
  supprimer: { color: "#DC2626", marginTop: 8 },
  bouton: {
    backgroundColor: "#DC2626",
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 5,
  },
  texteBouton: { color: "white", fontWeight: "bold", fontSize: 16 },
});
