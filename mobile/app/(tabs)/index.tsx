import { useCallback, useEffect, useRef, useState } from "react";
import {
  View, Text, StyleSheet, TouchableOpacity,
  ActivityIndicator, Animated, PanResponder, Dimensions,
} from "react-native";
import { discover, swipe as apiSwipe } from "../../services/api";
import { useLocation } from "../../hooks/useLocation";
import type { ProfileResponse } from "../../types";
import { QUIZ_QUESTIONS, DRINK_EMOJIS, PERSONALITY_EMOJIS } from "../../constants/quiz";

const SCREEN_WIDTH = Dimensions.get("window").width;
const SWIPE_THRESHOLD = SCREEN_WIDTH * 0.3;

export default function SwipeScreen() {
  const { coords } = useLocation();
  const [cards, setCards] = useState<ProfileResponse[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(false);
  const [matchBanner, setMatchBanner] = useState<string | null>(null);
  const position = useRef(new Animated.ValueXY()).current;
  const rotate = position.x.interpolate({
    inputRange: [-SCREEN_WIDTH / 2, 0, SCREEN_WIDTH / 2],
    outputRange: ["-10deg", "0deg", "10deg"],
    extrapolate: "clamp",
  });
  const likeOpacity = position.x.interpolate({ inputRange: [0, SCREEN_WIDTH / 4], outputRange: [0, 1], extrapolate: "clamp" });
  const nopeOpacity = position.x.interpolate({ inputRange: [-SCREEN_WIDTH / 4, 0], outputRange: [1, 0], extrapolate: "clamp" });

  const loadCards = useCallback(async () => {
    if (!coords) return;
    setLoading(true);
    try {
      const res = await discover(coords.latitude, coords.longitude);
      setCards(res.data);
      setCurrentIndex(0);
    } catch {}
    finally { setLoading(false); }
  }, [coords]);

  useEffect(() => { loadCards(); }, [loadCards]);

  const handleSwipe = async (direction: "left" | "right") => {
    const card = cards[currentIndex];
    if (!card) return;

    try {
      const res = await apiSwipe(card.user_id, direction);
      if (res.data.matched) {
        setMatchBanner(`🥂 It's a match with ${card.display_name}!`);
        setTimeout(() => setMatchBanner(null), 3000);
      }
    } catch {}

    position.setValue({ x: 0, y: 0 });
    setCurrentIndex((i) => i + 1);
  };

  const panResponder = PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onPanResponderMove: (_, gesture) => position.setValue({ x: gesture.dx, y: gesture.dy }),
    onPanResponderRelease: (_, gesture) => {
      if (gesture.dx > SWIPE_THRESHOLD) {
        Animated.timing(position, { toValue: { x: SCREEN_WIDTH, y: gesture.dy }, duration: 200, useNativeDriver: false }).start(() => handleSwipe("right"));
      } else if (gesture.dx < -SWIPE_THRESHOLD) {
        Animated.timing(position, { toValue: { x: -SCREEN_WIDTH, y: gesture.dy }, duration: 200, useNativeDriver: false }).start(() => handleSwipe("left"));
      } else {
        Animated.spring(position, { toValue: { x: 0, y: 0 }, useNativeDriver: false }).start();
      }
    },
  });

  const card = cards[currentIndex];

  if (loading) return <View style={styles.center}><ActivityIndicator size="large" color="#FFD700" /></View>;
  if (!coords) return <View style={styles.center}><Text style={styles.emptyText}>📍 Getting your location...</Text></View>;

  return (
    <View style={styles.container}>
      <Text style={styles.header}>🍺 DrunkMate</Text>

      {matchBanner && <View style={styles.matchBanner}><Text style={styles.matchText}>{matchBanner}</Text></View>}

      {!card ? (
        <View style={styles.center}>
          <Text style={styles.emptyText}>🫙 No more drunks nearby</Text>
          <TouchableOpacity style={styles.refreshBtn} onPress={loadCards}>
            <Text style={styles.refreshText}>Check again</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.cardContainer}>
          {/* Next card underneath */}
          {cards[currentIndex + 1] && (
            <View style={[styles.card, styles.cardBehind]}>
              <DrunkCard profile={cards[currentIndex + 1]} />
            </View>
          )}

          {/* Current card */}
          <Animated.View
            style={[styles.card, { transform: [{ translateX: position.x }, { translateY: position.y }, { rotate }] }]}
            {...panResponder.panHandlers}
          >
            <Animated.View style={[styles.likeLabel, { opacity: likeOpacity }]}>
              <Text style={styles.likeLabelText}>CHEERS 🥂</Text>
            </Animated.View>
            <Animated.View style={[styles.nopeLabel, { opacity: nopeOpacity }]}>
              <Text style={styles.nopeLabelText}>PASS 😬</Text>
            </Animated.View>
            <DrunkCard profile={card} />
          </Animated.View>
        </View>
      )}

      {card && (
        <View style={styles.buttons}>
          <TouchableOpacity style={[styles.btn, styles.nopeBtn]} onPress={() => handleSwipe("left")}>
            <Text style={styles.btnText}>😬</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.btn, styles.likeBtn]} onPress={() => handleSwipe("right")}>
            <Text style={styles.btnText}>🥂</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

function DrunkCard({ profile }: { profile: ProfileResponse }) {
  const drink = DRINK_EMOJIS[profile.go_to_drink] ?? "🍺";
  const personality = PERSONALITY_EMOJIS[profile.drunk_personality] ?? "😄";
  const simPct = profile.similarity ? Math.round(profile.similarity * 100) : null;
  const distStr = profile.distance_m
    ? profile.distance_m < 1000 ? `${Math.round(profile.distance_m)}m` : `${(profile.distance_m / 1000).toFixed(1)}km`
    : null;

  return (
    <View style={cardStyles.content}>
      <View style={cardStyles.avatarCircle}>
        <Text style={cardStyles.avatarEmoji}>{drink}{personality}</Text>
      </View>
      <Text style={cardStyles.name}>{profile.display_name}</Text>
      {simPct !== null && (
        <View style={[cardStyles.badge, simPct >= 70 && cardStyles.kindredBadge]}>
          <Text style={cardStyles.badgeText}>
            {simPct >= 70 ? "🤝 Kindred Spirit" : `${simPct}% match`}
          </Text>
        </View>
      )}
      {distStr && <Text style={cardStyles.distance}>📍 {distStr} away</Text>}
      {profile.bio && <Text style={cardStyles.bio}>"{profile.bio}"</Text>}
      <View style={cardStyles.tags}>
        <Tag label={QUIZ_QUESTIONS.go_to_drink.options[profile.go_to_drink]} />
        <Tag label={QUIZ_QUESTIONS.drunk_personality.options[profile.drunk_personality]} />
        <Tag label={QUIZ_QUESTIONS.bar_preference.options[profile.bar_preference]} />
      </View>
    </View>
  );
}

function Tag({ label }: { label: string }) {
  return <View style={cardStyles.tag}><Text style={cardStyles.tagText}>{label}</Text></View>;
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0d0d1a", paddingTop: 50 },
  header: { fontSize: 24, fontWeight: "bold", color: "#FFD700", textAlign: "center", marginBottom: 10 },
  cardContainer: { flex: 1, alignItems: "center", justifyContent: "center" },
  card: {
    width: SCREEN_WIDTH - 32, position: "absolute",
    borderRadius: 20, backgroundColor: "#1a0a2e",
    shadowColor: "#000", shadowOpacity: 0.4, shadowRadius: 10,
    elevation: 5,
  },
  cardBehind: { top: 10, transform: [{ scale: 0.95 }] },
  likeLabel: {
    position: "absolute", top: 20, left: 20, zIndex: 10,
    backgroundColor: "#22c55e22", borderRadius: 8, padding: 8, borderWidth: 2, borderColor: "#22c55e",
  },
  likeLabelText: { color: "#22c55e", fontWeight: "bold", fontSize: 20 },
  nopeLabel: {
    position: "absolute", top: 20, right: 20, zIndex: 10,
    backgroundColor: "#ef444422", borderRadius: 8, padding: 8, borderWidth: 2, borderColor: "#ef4444",
  },
  nopeLabelText: { color: "#ef4444", fontWeight: "bold", fontSize: 20 },
  buttons: { flexDirection: "row", justifyContent: "center", gap: 40, paddingBottom: 30, paddingTop: 10 },
  btn: { width: 70, height: 70, borderRadius: 35, alignItems: "center", justifyContent: "center", elevation: 5 },
  nopeBtn: { backgroundColor: "#7f1d1d" },
  likeBtn: { backgroundColor: "#14532d" },
  btnText: { fontSize: 30 },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  emptyText: { color: "#aaa", fontSize: 18, marginBottom: 20 },
  refreshBtn: { backgroundColor: "#6B21A8", padding: 14, borderRadius: 10 },
  refreshText: { color: "#fff", fontSize: 16 },
  matchBanner: { backgroundColor: "#FFD700", padding: 12, marginHorizontal: 16, borderRadius: 10, marginBottom: 8 },
  matchText: { color: "#000", fontWeight: "bold", textAlign: "center", fontSize: 16 },
});

const cardStyles = StyleSheet.create({
  content: { padding: 24, alignItems: "center" },
  avatarCircle: {
    width: 100, height: 100, borderRadius: 50, backgroundColor: "#2d1b4e",
    alignItems: "center", justifyContent: "center", marginBottom: 16,
  },
  avatarEmoji: { fontSize: 40 },
  name: { color: "#fff", fontSize: 26, fontWeight: "bold", marginBottom: 8 },
  badge: { backgroundColor: "#2d1b4e", borderRadius: 12, paddingHorizontal: 12, paddingVertical: 4, marginBottom: 8 },
  kindredBadge: { backgroundColor: "#14532d" },
  badgeText: { color: "#FFD700", fontWeight: "bold" },
  distance: { color: "#aaa", marginBottom: 8 },
  bio: { color: "#ccc", fontStyle: "italic", textAlign: "center", marginBottom: 12, paddingHorizontal: 8 },
  tags: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: 6 },
  tag: { backgroundColor: "#3b0764", borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4 },
  tagText: { color: "#d8b4fe", fontSize: 12 },
});
