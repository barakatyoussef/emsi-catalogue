import { useEffect } from "react";
import { Stack } from "expo-router";
import { Provider } from "react-redux";
import { AuthProvider, useAuth } from "../context/AuthContext";
import { store } from "../redux/store";
import { initDB } from "../db/database";

function RootNavigator() {
  const { user } = useAuth();
  const estConnecte = user !== null;

  return (
    <Stack>
      <Stack.Protected guard={estConnecte}>
        <Stack.Screen name="(Drawer)" options={{ headerShown: false }} />
        <Stack.Screen name="details" options={{ title: "Détails article" }} />
        <Stack.Screen name="detailsClients" options={{ title: "Détail client" }} />
        <Stack.Screen name="scanner" options={{ title: "Scanner un produit" }} />
      </Stack.Protected>

      <Stack.Protected guard={!estConnecte}>
        <Stack.Screen name="login" options={{ headerShown: false }} />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  useEffect(() => {
    initDB();
  }, []);

  return (
    <Provider store={store}>
      <AuthProvider>
        <RootNavigator />
      </AuthProvider>
    </Provider>
  );
}
