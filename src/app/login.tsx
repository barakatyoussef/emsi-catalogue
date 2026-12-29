import { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { login } = useAuth() as any;
  const [identifiant, setIdentifiant] = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const [erreur, setErreur] = useState("");
  const [chargement, setChargement] = useState(false);

  async function seConnecter() {
    if (!identifiant.trim() || !motDePasse) {
      setErreur("Veuillez saisir le login et le mot de passe");
      return;
    }

    setErreur("");
    setChargement(true);
    try {
      const ok = await login(identifiant, motDePasse);
      if (!ok) {
        setErreur("Login ou mot de passe incorrect");
      }
    } finally {
      setChargement(false);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.titre}>Catalogue EMSI</Text>
      <Text style={styles.sousTitre}>Connexion</Text>

      <TextInput
        style={styles.input}
        placeholder="Login"
        value={identifiant}
        onChangeText={setIdentifiant}
        autoCapitalize="none"
        editable={!chargement}
      />

      <TextInput
        style={styles.input}
        placeholder="Mot de passe"
        value={motDePasse}
        onChangeText={setMotDePasse}
        secureTextEntry
        editable={!chargement}
      />

      {erreur !== "" && <Text style={styles.erreur}>{erreur}</Text>}

      <Pressable
        style={[styles.bouton, chargement && { opacity: 0.6 }]}
        onPress={seConnecter}
        disabled={chargement}
      >
        {chargement ? (
          <ActivityIndicator color="white" />
        ) : (
          <Text style={styles.texteBouton}>Se connecter</Text>
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 25,
    backgroundColor: "#F3F6FA",
  },
  titre: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#172B4D",
    textAlign: "center",
  },
  sousTitre: {
    fontSize: 18,
    color: "#475569",
    textAlign: "center",
    marginBottom: 30,
  },
  input: {
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: "#DDD",
    borderRadius: 8,
    padding: 12,
    marginBottom: 15,
  },
  erreur: {
    color: "#DC2626",
    marginBottom: 15,
    textAlign: "center",
  },
  bouton: {
    backgroundColor: "#1D4ED8",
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
