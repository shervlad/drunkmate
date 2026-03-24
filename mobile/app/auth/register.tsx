import { useState } from "react";
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  Alert, ActivityIndicator, KeyboardAvoidingView, Platform,
} from "react-native";
import { useRouter } from "expo-router";
import { jwtDecode } from "jwt-decode";
import { register } from "../../services/api";
import { useAuthStore } from "../../stores/authStore";

export default function RegisterScreen() {
  const router = useRouter();
  const { setAuth } = useAuthStore();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (!name || !phone || !password) {
      Alert.alert("Fill everything in! We need to know who the drunk is.");
      return;
    }
    setLoading(true);
    try {
      const res = await register(phone, name, password);
      const decoded = jwtDecode<{ sub: string }>(res.data.access_token);
      await setAuth(res.data.access_token, decoded.sub);
      router.replace("/(tabs)/profile");
    } catch (e: any) {
      Alert.alert(e.response?.data?.detail || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <Text style={styles.title}>🍺 Join DrunkMate</Text>
      <Text style={styles.subtitle}>First drink is on us (not really)</Text>

      <TextInput
        style={styles.input}
        placeholder="Your drunk name"
        placeholderTextColor="#666"
        value={name}
        onChangeText={setName}
      />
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

      <TouchableOpacity style={styles.button} onPress={handleRegister} disabled={loading}>
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Let's Drink 🥂</Text>}
      </TouchableOpacity>

      <TouchableOpacity onPress={() => router.back()}>
        <Text style={styles.link}>← Back to login</Text>
      </TouchableOpacity>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0d0d1a", justifyContent: "center", padding: 24 },
  title: { fontSize: 36, fontWeight: "bold", color: "#FFD700", textAlign: "center", marginBottom: 8 },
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
