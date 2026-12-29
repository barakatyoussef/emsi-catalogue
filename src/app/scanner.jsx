import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import { getArticlesLocal } from "../db/database";
import { chargerArticles } from "../services/syncService";
import { usePanier } from "../store/panierStore";

export default function Scanner() {
  const [permission, requestPermission] = useCameraPermissions();
  const [enPause, setEnPause] = useState(false);
  const [lampe, setLampe] = useState(false);
  const [message, setMessage] = useState("Visez le QR code d'un produit");
  const [listeArticles, setListeArticles] = useState(() => getArticlesLocal());

  const router = useRouter();
  const ajouter = usePanier((state) => state.ajouter);

  useEffect(() => {
    chargerArticles().then(({ data }) => {
      if (Array.isArray(data) && data.length > 0) {
        setListeArticles(data);
      }
    });
  }, []);

  if (!permission) return <View />;

  if (!permission.granted) {
    return (
      <View style={styles.centre}>
        <Text style={styles.texte}>
          L'app a besoin de la caméra pour scanner les produits.
        </Text>
        <Pressable style={styles.bouton} onPress={requestPermission}>
          <Text style={styles.texteBouton}>Autoriser la caméra</Text>
        </Pressable>
      </View>
    );
  }

  function quandScanne({ data }) {
    setEnPause(true);

    if (!data || !data.startsWith("EMSI-PRODUIT:")) {
      setMessage("Ce QR code n'est pas un produit EMSI");
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } else {
      const valeur = data.split(":")[1]?.trim() ?? "";
      const indexNum = Number(valeur);

      const produit = listeArticles.find(
        (a, idx) =>
          String(a.id) === valeur ||
          String(a.code).toLowerCase() === valeur.toLowerCase() ||
          (!Number.isNaN(indexNum) && idx + 1 === indexNum)
      );

      if (!produit) {
        setMessage("Produit introuvable (" + valeur + ")");
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      } else {
        ajouter(produit);
        setMessage(produit.nom + " ajouté au panier !");
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
    }

    setTimeout(() => setEnPause(false), 1500);
  }

  return (
    <View style={{ flex: 1 }}>
      <CameraView
        style={{ flex: 1 }}
        facing="back"
        enableTorch={lampe}
        barcodeScannerSettings={{ barcodeTypes: ["qr"] }}
        onBarcodeScanned={enPause ? undefined : quandScanne}
      />

      <View style={styles.bas}>
        <Text style={styles.message}>{message}</Text>

        <Pressable style={styles.bouton} onPress={() => setLampe(!lampe)}>
          <Text style={styles.texteBouton}>
            {lampe ? "Éteindre la lampe" : "Allumer la lampe"}
          </Text>
        </Pressable>

        <Pressable
          style={[styles.bouton, { backgroundColor: "#334155" }]}
          onPress={() => router.back()}
        >
          <Text style={styles.texteBouton}>Retour</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  centre: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 25,
    gap: 15,
  },
  texte: { textAlign: "center", fontSize: 16, color: "#172B4D" },
  bas: { padding: 15, gap: 10, backgroundColor: "#172B4D" },
  message: { color: "white", textAlign: "center", fontSize: 16, fontWeight: "600" },
  bouton: {
    backgroundColor: "#1D4ED8",
    padding: 14,
    borderRadius: 8,
    alignItems: "center",
  },
  texteBouton: { color: "white", fontWeight: "bold" },
});
