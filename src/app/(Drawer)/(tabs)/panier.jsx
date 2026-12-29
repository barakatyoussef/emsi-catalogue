import { useCallback, useState } from "react";
import { Alert, FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { useDispatch } from "react-redux";
import * as Haptics from "expo-haptics";
import * as Speech from "expo-speech";
import { usePanier } from "../../../store/panierStore";
import { useAuth } from "../../../context/AuthContext";
import { ajouterCommande } from "../../../redux/commandesSlice";
import { enregistrerCommandeHybride } from "../../../services/syncService";
import { lirePosition } from "../../../utilitaires/position";
import { useSecousse } from "../../../utilitaires/secousse";

export default function Panier() {
  const articles = usePanier((state) => state.articles);
  const ajouter = usePanier((state) => state.ajouter);
  const diminuer = usePanier((state) => state.diminuer);
  const retirer = usePanier((state) => state.retirer);
  const vider = usePanier((state) => state.vider);

  const dispatch = useDispatch();
  const router = useRouter();
  const { user } = useAuth();

  const [message, setMessage] = useState("");
  const [chargementGPS, setChargementGPS] = useState(false);
  const [demandeVider, setDemandeVider] = useState(false);

  const demanderSecousse = useCallback(() => {
    if (articles.length > 0 && !demandeVider) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      setDemandeVider(true);
    }
  }, [articles.length, demandeVider]);

  useSecousse(demanderSecousse);

  let total = 0;
  for (const a of articles) {
    total = total + a.prix * a.quantite;
  }

  async function commander() {
    if (articles.length === 0) {
      Alert.alert("Commande vide", "Ajoutez au moins un article avant d'enregistrer.");
      return;
    }

    setChargementGPS(true);

    try {
      const position = await lirePosition();
      const latitude = position?.latitude ?? null;
      const longitude = position?.longitude ?? null;
      const ville = position?.ville ?? null;

      // 1. Double sauvegarde : SQLite + Supabase
      const { mode } = await enregistrerCommandeHybride({
        articles: articles.map((a) => ({ ...a })),
        total,
        latitude,
        longitude,
        ville,
        login: user?.login ?? null,
      });

      // 2. Sauvegarde Redux
      const commande = {
        id: Date.now(),
        date: new Date().toLocaleString("fr-FR"),
        login: user?.login,
        articles: articles.map((a) => ({ ...a })),
        total,
        latitude,
        longitude,
        ville,
      };
      dispatch(ajouterCommande(commande));

      // 3. Vibreur + Voix
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Speech.speak(
        "Commande enregistrée. Total : " + total.toFixed(2) + " dirhams.",
        { language: "fr-FR" }
      );

      const infoSync =
        mode === "double"
          ? "SQLite + Supabase (Synchronisée)"
          : "SQLite uniquement (Hors-ligne)";

      setDemandeVider(false);
      setMessage(
        "Commande validée (" + total.toFixed(2) + " DH) — " + infoSync
      );
      vider();

      const infoGPS =
        latitude !== null && longitude !== null
          ? `\nPosition (X, Y) : ${latitude.toFixed(5)}, ${longitude.toFixed(5)}${ville ? ` (${ville})` : ""}`
          : "\nPosition GPS : non disponible";

      setTimeout(() => {
        Alert.alert(
          "Succès",
          `Commande enregistrée (${total.toFixed(2)} DH) !\nStockage : ${infoSync}${infoGPS}`,
          [
            { text: "Rester ici", style: "cancel" },
            {
              text: "Voir mes commandes",
              onPress: () => router.push("/commandesSauvegardees"),
            },
          ]
        );
      }, 1200);
    } catch (e) {
      Alert.alert("Erreur", e?.message ?? "Impossible d'enregistrer la commande.");
    } finally {
      setChargementGPS(false);
    }
  }

  if (articles.length === 0) {
    return (
      <View style={styles.vide}>
        <Text style={styles.titre}>Votre panier est vide</Text>
        {message !== "" && <Text style={styles.succes}>{message}</Text>}
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {demandeVider && (
        <View style={styles.bandeau}>
          <Text style={styles.texteBandeau}>
            Vous avez secoué le téléphone. Vider le panier ?
          </Text>
          <View style={styles.bandeauActions}>
            <Pressable
              onPress={() => {
                vider();
                setDemandeVider(false);
              }}
            >
              <Text style={styles.oui}>Oui, vider</Text>
            </Pressable>
            <Pressable onPress={() => setDemandeVider(false)}>
              <Text style={styles.non}>Non</Text>
            </Pressable>
          </View>
        </View>
      )}

      <FlatList
        data={articles}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <View style={styles.ligne}>
            <View style={{ flex: 1 }}>
              <Text style={styles.nom}>{item.nom}</Text>
              <Text>
                {item.prix} DH x {item.quantite} = {(item.prix * item.quantite).toFixed(2)} DH
              </Text>
            </View>

            <Pressable style={styles.petitBouton} onPress={() => diminuer(item.id)}>
              <Text style={styles.texteBouton}>-</Text>
            </Pressable>

            <Text style={styles.quantite}>{item.quantite}</Text>

            <Pressable style={styles.petitBouton} onPress={() => ajouter(item)}>
              <Text style={styles.texteBouton}>+</Text>
            </Pressable>

            <Pressable onPress={() => retirer(item.id)}>
              <Text style={styles.supprimer}>Supprimer</Text>
            </Pressable>
          </View>
        )}
      />

      <Text style={styles.total}>Total : {total.toFixed(2)} DH</Text>

      <Pressable
        style={[styles.bouton, chargementGPS && { opacity: 0.6 }]}
        onPress={commander}
        disabled={chargementGPS}
      >
        <Text style={styles.texteBouton}>
          {chargementGPS ? "Enregistrement en cours..." : "Commander"}
        </Text>
      </Pressable>

      <Pressable style={[styles.bouton, styles.boutonVider]} onPress={vider}>
        <Text style={styles.texteBouton}>Vider le panier</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 15, backgroundColor: "#F3F6FA" },
  vide: { flex: 1, justifyContent: "center", alignItems: "center", padding: 25 },
  titre: { fontSize: 20, fontWeight: "bold", color: "#172B4D" },
  succes: { color: "#16A34A", marginTop: 15, textAlign: "center", fontWeight: "600" },
  bandeau: {
    backgroundColor: "#FEF3C7",
    borderColor: "#F59E0B",
    borderWidth: 1,
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
    gap: 8,
  },
  texteBandeau: { color: "#92400E", fontWeight: "600" },
  bandeauActions: { flexDirection: "row", gap: 20 },
  oui: { color: "#DC2626", fontWeight: "bold" },
  non: { color: "#1D4ED8", fontWeight: "bold" },
  ligne: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "white",
    padding: 12,
    borderRadius: 8,
    marginBottom: 10,
    gap: 8,
  },
  nom: { fontWeight: "bold", fontSize: 16, color: "#172B4D" },
  petitBouton: {
    backgroundColor: "#1D4ED8",
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  quantite: { fontSize: 16, fontWeight: "bold", minWidth: 20, textAlign: "center" },
  supprimer: { color: "#DC2626", marginLeft: 6 },
  total: {
    fontSize: 20,
    fontWeight: "bold",
    textAlign: "right",
    marginVertical: 15,
    color: "#172B4D",
  },
  bouton: {
    backgroundColor: "#1D4ED8",
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
  },
  boutonVider: { backgroundColor: "#DC2626", marginTop: 10 },
  texteBouton: { color: "white", fontWeight: "bold", fontSize: 16 },
});
