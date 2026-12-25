import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { usePanier } from "../../../store/panierStore";

export default function TabsLayout() {
  const nombre = usePanier((state: any) =>
    state.articles.reduce((somme: number, a: any) => somme + a.quantite, 0),
  );

  return (
    <Tabs>
      <Tabs.Screen
        name="index"
        options={{
          title: "Articles",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="list-outline" size={size} color={color as string} />
          ),
        }}
      />

      <Tabs.Screen
        name="clients"
        options={{
          title: "Clients",
          tabBarIcon: ({ color, size }) => (
            <Ionicons
              name="people-outline"
              size={size}
              color={color as string}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="panier"
        options={{
          title: "Panier",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="cart-outline" size={size} color={color as string} />
          ),
          tabBarBadge: nombre > 0 ? nombre : undefined,
        }}
      />
    </Tabs>
  );
}
