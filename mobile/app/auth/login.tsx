import { useState } from "react";
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  Alert, ActivityIndicator, KeyboardAvoidingView, Platform,
} from "react-native";
import { useRouter } from "expo-router";
import { jwtDecode } from "jwt-decode";
import { login } from "../../services/api";
import { useAuthStore } from "../../stores/authStore";

export default function LoginScreen() {
  const router = useRouter();
  const { setAuth } = useAuthStore();
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!phone || !password) {
      Alert.alert("Fill in all fields, drunk!");
      return;
    }
    setLoading(true);
    try {
      const res = await login(phone, password);
      const decoded = jwtDecode<{ sub: string }>(res.data.access_token);
      await setAuth(res.data.access_token, decoded.sub);
      router.replace("/(tabs)/swipe");
    } catch (e: any) {
      Alert.alert("Wrong credentials, are you sure you're sober enough to type?");
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <Text style={styles.title}>🍺 DrunkMate</Text>
      <Text style={styles.subtitle}>Find your drinking soulmate</Text>

      <TextInput
        style={styles.input}
        placeholder="Phone number"
        placeholderTextColor="#666"
        value={phone}
        onChangeText={setPhone}
        keyboardType="phone-pad"
        autoCapitalize="none"
      />
      <TextInput
        style={styles.input}
        placeholder="Password"
        placeholderTextColor="#666"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />

      <TouchableOpacity style={styles.button} onPress={handleLogin} disabled={loading}>
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Login 🥃</Text>}
      </TouchableOpacity>

      <TouchableOpacity onPress={() => router.push("/auth/register")}>
        <Text style={styles.link}>No account? Join the drunks →</Text>
      </TouchableOpacity>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0d0d1a", justifyContent: "center", padding: 24 },
  title: { fontSize: 42, fontWeight: "bold", color: "#FFD700", textAlign: "center", marginBottom: 8 },
  subtitle: { color: "#aaa", textAlign: "center", marginBottom: 40, fontSize: 16 },
  input: {
    backgroundColor: "#1a1a2e", color: "#fff", padding: 16, borderRadius: 12,
    marginBottom: 16, fontSize: 16, borderWidth: 1, borderColor: "#333",
  },
  button: {
    backgroundColor: "#6B21A8", padding: 16, borderRadius: 12,
    alignItems: "center", marginBottom: 16,
  },
  buttonText: { color: "#fff", fontSize: 18, fontWeight: "bold" },
  link: { color: "#a855f7", textAlign: "center", fontSize: 16 },
});
