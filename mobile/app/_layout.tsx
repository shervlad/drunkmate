import { useEffect } from "react";
import { Stack, useRouter } from "expo-router";
import { useAuthStore } from "../stores/authStore";
import { useProximityAlert } from "../hooks/useProximityAlert";
import { useLocation } from "../hooks/useLocation";

export default function RootLayout() {
  const { loadAuth, token, isLoading } = useAuthStore();
  const router = useRouter();

  useProximityAlert();
  useLocation();

  useEffect(() => {
    loadAuth();
  }, []);

  useEffect(() => {
    if (!isLoading) {
      if (!token) {
        router.replace("/auth/login");
      }
    }
  }, [isLoading, token]);

  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: "#0d0d1a" } }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="auth/login" />
      <Stack.Screen name="auth/register" />
      <Stack.Screen name="chat/[matchId]" options={{ headerShown: true, headerStyle: { backgroundColor: "#1a0a2e" }, headerTintColor: "#fff", title: "Chat" }} />
    </Stack>
  );
}
