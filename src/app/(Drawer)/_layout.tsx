import { Ionicons } from "@expo/vector-icons";
import { Drawer } from "expo-router/drawer";
import { Pressable } from "react-native";
import { useAuth } from "../../context/AuthContext";

export default function DrawerLayout() {
  const { user, logout } = useAuth() as any;
  const estAdmin = user?.login === "admin";

  return (
    <Drawer
      screenOptions={{
        drawerActiveTintColor: "#1D4ED8",
        drawerInactiveTintColor: "#64748B",
        drawerLabelStyle: { fontWeight: "500", marginLeft: -10 },
        headerTintColor: "#172B4D",
        headerStyle: { backgroundColor: "#FFFFFF" },
        headerRight: () => (
          <Pressable onPress={logout} style={{ marginRight: 15, padding: 5 }}>
            <Ionicons name="log-out-outline" size={22} color="#DC2626" />
          </Pressable>
        ),
      }}
    >
      <Drawer.Screen
        name="(tabs)"
        options={{
          title: "Bonjour " + (user?.nom ?? ""),
          drawerLabel: "Accueil",
          drawerIcon: ({ color, size }) => (
            <Ionicons name="home-outline" size={size} color={color as string} />
          ),
        }}
      />

      <Drawer.Screen
        name="commandes"
        options={{
          title: "Mes commandes",
          drawerLabel: "Mes commandes",
          drawerIcon: ({ color, size }) => (
            <Ionicons name="receipt-outline" size={size} color={color as string} />
          ),
        }}
      />

      <Drawer.Screen
        name="commandesSauvegardees"
        options={{
          title: "Commandes sauvegardées",
          drawerLabel: "Commandes sauvegardées",
          drawerIcon: ({ color, size }) => (
            <Ionicons name="save-outline" size={size} color={color as string} />
          ),
        }}
      />

      {/* Page visible UNIQUEMENT pour admin */}
      <Drawer.Protected guard={estAdmin}>
        <Drawer.Screen
          name="admin"
          options={{
            title: "Administration",
            drawerLabel: "Admin",
            drawerIcon: ({ color, size }) => (
              <Ionicons
                name="shield-checkmark-outline"
                size={size}
                color={color as string}
              />
            ),
          }}
        />
      </Drawer.Protected>

      <Drawer.Screen
        name="parametres"
        options={{
          title: "Paramètres",
          drawerLabel: "Paramètres",
          drawerIcon: ({ color, size }) => (
            <Ionicons name="settings-outline" size={size} color={color as string} />
          ),
        }}
      />

      <Drawer.Screen
        name="apropos"
        options={{
          title: "À propos",
          drawerLabel: "À propos",
          drawerIcon: ({ color, size }) => (
            <Ionicons
              name="information-circle-outline"
              size={size}
              color={color as string}
            />
          ),
        }}
      />
    </Drawer>
  );
}
