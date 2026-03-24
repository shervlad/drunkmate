import { useCallback, useEffect, useState } from "react";
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, RefreshControl } from "react-native";
import { useRouter } from "expo-router";
import { getMatches } from "../../services/api";
import type { MatchResponse } from "../../types";

export default function MatchesScreen() {
  const router = useRouter();
  const [matches, setMatches] = useState<MatchResponse[]>([]);
  const [loading, setLoading] = useState(true);

  const loadMatches = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getMatches();
      setMatches(res.data);
    } catch {}
    finally { setLoading(false); }
  }, []);

  useEffect(() => { loadMatches(); }, [loadMatches]);

  if (loading) return <View style={styles.center}><ActivityIndicator size="large" color="#FFD700" /></View>;

  return (
    <View style={styles.container}>
      <Text style={styles.header}>🥂 Your Drinking Buddies</Text>
      {matches.length === 0 ? (
        <View style={styles.center}>
          <Text style={styles.emptyText}>No matches yet — go swipe!</Text>
        </View>
      ) : (
        <FlatList
          data={matches}
          keyExtractor={(m) => m.id}
          refreshControl={<RefreshControl refreshing={loading} onRefresh={loadMatches} tintColor="#FFD700" />}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.matchCard}
              onPress={() => router.push(`/chat/${item.id}`)}
            >
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>🍺</Text>
              </View>
              <View style={styles.matchInfo}>
                <Text style={styles.matchName}>{item.other_user_name}</Text>
                <Text style={styles.matchSub}>{Math.round(item.similarity * 100)}% kindred drunk</Text>
              </View>
              <Text style={styles.arrow}>→</Text>
            </TouchableOpacity>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0d0d1a", paddingTop: 50 },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  header: { fontSize: 24, fontWeight: "bold", color: "#FFD700", textAlign: "center", marginBottom: 16 },
  emptyText: { color: "#aaa", fontSize: 16 },
  matchCard: {
    flexDirection: "row", alignItems: "center", backgroundColor: "#1a0a2e",
    marginHorizontal: 16, marginBottom: 10, borderRadius: 14, padding: 14,
    borderWidth: 1, borderColor: "#2d1b4e",
  },
  avatar: { width: 50, height: 50, borderRadius: 25, backgroundColor: "#3b0764", alignItems: "center", justifyContent: "center" },
  avatarText: { fontSize: 24 },
  matchInfo: { flex: 1, marginLeft: 14 },
  matchName: { color: "#fff", fontSize: 18, fontWeight: "bold" },
  matchSub: { color: "#a855f7", fontSize: 13, marginTop: 2 },
  arrow: { color: "#FFD700", fontSize: 20 },
});
