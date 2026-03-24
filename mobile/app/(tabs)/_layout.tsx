import { Tabs } from "expo-router";
import { Text } from "react-native";

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: { backgroundColor: "#1a0a2e", borderTopColor: "#333" },
        tabBarActiveTintColor: "#FFD700",
        tabBarInactiveTintColor: "#666",
      }}
    >
      <Tabs.Screen
        name="index"
        options={{ title: "Discover", tabBarIcon: ({ color }) => <Text style={{ fontSize: 22, color }}>🍺</Text> }}
      />
      <Tabs.Screen
        name="matches"
        options={{ title: "Matches", tabBarIcon: ({ color }) => <Text style={{ fontSize: 22, color }}>🥂</Text> }}
      />
      <Tabs.Screen
        name="map"
        options={{ title: "Hotspots", tabBarIcon: ({ color }) => <Text style={{ fontSize: 22, color }}>🗺️</Text> }}
      />
      <Tabs.Screen
        name="profile"
        options={{ title: "Profile", tabBarIcon: ({ color }) => <Text style={{ fontSize: 22, color }}>👤</Text> }}
      />
    </Tabs>
  );
}
