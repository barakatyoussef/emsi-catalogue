import { Pressable, StyleSheet, Text, View } from "react-native";
import { useAuth } from "../../context/AuthContext";

export default function Parametres() {
  const { user, logout } = useAuth();

  return (
    <View style={styles.container}>
      <Text style={styles.titre}>Paramètres</Text>

      <View style={styles.carte}>
        <Text style={styles.label}>Utilisateur connecté :</Text>
        <Text style={styles.valeur}>{user?.nom ?? "-"}</Text>
        <Text style={styles.sousTexte}>Login : {user?.login ?? "-"}</Text>
      </View>

      <Pressable style={styles.bouton} onPress={logout}>
        <Text style={styles.texteBouton}>Se déconnecter</Text>
      </Pressable>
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
    marginBottom: 25,
  },
  label: {
    fontSize: 14,
    color: "#475569",
    marginBottom: 5,
  },
  valeur: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#172B4D",
    marginBottom: 5,
  },
  sousTexte: {
    fontSize: 14,
    color: "#64748B",
  },
  bouton: {
    backgroundColor: "#DC2626",
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
  },
  texteBouton: {
    color: "white",
    fontWeight: "bold",
    fontSize: 16,
  },
});
