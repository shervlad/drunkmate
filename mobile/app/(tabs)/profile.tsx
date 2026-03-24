import { useCallback, useEffect, useState } from "react";
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  ActivityIndicator, Alert, TextInput,
} from "react-native";
import { getMyProfile, submitQuiz } from "../../services/api";
import { useAuthStore } from "../../stores/authStore";
import { QUIZ_FIELDS, QUIZ_QUESTIONS } from "../../constants/quiz";
import type { ProfileResponse } from "../../types";

export default function ProfileScreen() {
  const { logout } = useAuthStore();
  const [profile, setProfile] = useState<ProfileResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [quizStep, setQuizStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [bio, setBio] = useState("");
  const [karaoke, setKaraoke] = useState("");
  const [showQuiz, setShowQuiz] = useState(false);

  const loadProfile = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getMyProfile();
      setProfile(res.data);
      if (!res.data) setShowQuiz(true);
    } catch {}
    finally { setLoading(false); }
  }, []);

  useEffect(() => { loadProfile(); }, [loadProfile]);

  const handleAnswer = (field: string, index: number) => {
    setAnswers((prev) => ({ ...prev, [field]: index }));
    if (quizStep < QUIZ_FIELDS.length - 1) {
      setQuizStep((s) => s + 1);
    }
  };

  const handleSubmit = async () => {
    if (Object.keys(answers).length < QUIZ_FIELDS.length) {
      Alert.alert("Answer all questions first!");
      return;
    }
    setSaving(true);
    try {
      const res = await submitQuiz({ ...answers, bio: bio || null, karaoke_song: karaoke || null });
      setProfile(res.data);
      setShowQuiz(false);
    } catch (e: any) {
      Alert.alert(e.response?.data?.detail || "Save failed");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <View style={styles.center}><ActivityIndicator size="large" color="#FFD700" /></View>;

  if (showQuiz || !profile) {
    const field = QUIZ_FIELDS[quizStep];
    const q = QUIZ_QUESTIONS[field];
    const answered = Object.keys(answers).length;

    return (
      <View style={styles.container}>
        <Text style={styles.header}>🍺 Your Drunk Profile</Text>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${(answered / QUIZ_FIELDS.length) * 100}%` }]} />
        </View>
        <Text style={styles.progressText}>{answered} / {QUIZ_FIELDS.length}</Text>

        {answered < QUIZ_FIELDS.length ? (
          <View style={styles.questionBox}>
            <Text style={styles.question}>{q.label}</Text>
            <ScrollView>
              {q.options.map((option, idx) => (
                <TouchableOpacity
                  key={idx}
                  style={[styles.option, answers[field] === idx && styles.selectedOption]}
                  onPress={() => handleAnswer(field, idx)}
                >
                  <Text style={[styles.optionText, answers[field] === idx && styles.selectedOptionText]}>
                    {option}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <View style={styles.stepNav}>
              {quizStep > 0 && (
                <TouchableOpacity onPress={() => setQuizStep((s) => s - 1)}>
                  <Text style={styles.navBtn}>← Back</Text>
                </TouchableOpacity>
              )}
              {quizStep < QUIZ_FIELDS.length - 1 && (
                <TouchableOpacity onPress={() => setQuizStep((s) => s + 1)}>
                  <Text style={styles.navBtn}>Next →</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        ) : (
          <View style={styles.questionBox}>
            <Text style={styles.question}>Anything to add?</Text>
            <TextInput
              style={styles.textInput}
              placeholder="Your bio (optional)"
              placeholderTextColor="#555"
              value={bio}
              onChangeText={setBio}
              multiline
            />
            <TextInput
              style={styles.textInput}
              placeholder="Karaoke song (optional)"
              placeholderTextColor="#555"
              value={karaoke}
              onChangeText={setKaraoke}
            />
            <TouchableOpacity style={styles.saveBtn} onPress={handleSubmit} disabled={saving}>
              {saving ? <ActivityIndicator color="#fff" /> : <Text style={styles.saveBtnText}>Save Profile 🥂</Text>}
            </TouchableOpacity>
          </View>
        )}
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.header}>👤 {profile.display_name}</Text>
      {profile.bio && <Text style={styles.bio}>"{profile.bio}"</Text>}

      <View style={styles.answersGrid}>
        {QUIZ_FIELDS.map((field) => {
          const q = QUIZ_QUESTIONS[field];
          const val = profile[field as keyof ProfileResponse] as number;
          const answer = field === "drunk_texting_score" ? `${val}/10` : q.options[val] ?? val;
          return (
            <View key={field} style={styles.answerCard}>
              <Text style={styles.answerLabel}>{q.label}</Text>
              <Text style={styles.answerValue}>{answer}</Text>
            </View>
          );
        })}
      </View>

      {profile.karaoke_song && (
        <View style={styles.karaoke}>
          <Text style={styles.karaokeText}>🎤 Karaoke: {profile.karaoke_song}</Text>
        </View>
      )}

      <TouchableOpacity style={styles.editBtn} onPress={() => { setShowQuiz(true); setQuizStep(0); }}>
        <Text style={styles.editBtnText}>Edit Profile ✏️</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0d0d1a", paddingTop: 50 },
  center: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: "#0d0d1a" },
  header: { fontSize: 26, fontWeight: "bold", color: "#FFD700", textAlign: "center", marginBottom: 16 },
  bio: { color: "#aaa", fontStyle: "italic", textAlign: "center", marginBottom: 16, paddingHorizontal: 24 },
  progressBar: { height: 6, backgroundColor: "#333", marginHorizontal: 24, borderRadius: 3, marginBottom: 6 },
  progressFill: { height: 6, backgroundColor: "#a855f7", borderRadius: 3 },
  progressText: { color: "#aaa", textAlign: "center", marginBottom: 20 },
  questionBox: { marginHorizontal: 16, flex: 1 },
  question: { color: "#fff", fontSize: 20, fontWeight: "bold", marginBottom: 20, textAlign: "center" },
  option: {
    backgroundColor: "#1a1a2e", borderRadius: 12, padding: 16,
    marginBottom: 10, borderWidth: 1, borderColor: "#333",
  },
  selectedOption: { backgroundColor: "#3b0764", borderColor: "#a855f7" },
  optionText: { color: "#ccc", fontSize: 16, textAlign: "center" },
  selectedOptionText: { color: "#FFD700", fontWeight: "bold" },
  stepNav: { flexDirection: "row", justifyContent: "space-between", marginTop: 16 },
  navBtn: { color: "#a855f7", fontSize: 16, padding: 8 },
  textInput: {
    backgroundColor: "#1a1a2e", color: "#fff", padding: 14, borderRadius: 12,
    marginBottom: 12, borderWidth: 1, borderColor: "#333",
  },
  saveBtn: { backgroundColor: "#6B21A8", padding: 16, borderRadius: 12, alignItems: "center" },
  saveBtnText: { color: "#fff", fontSize: 18, fontWeight: "bold" },
  answersGrid: { padding: 16, gap: 10 },
  answerCard: { backgroundColor: "#1a0a2e", borderRadius: 12, padding: 12, borderWidth: 1, borderColor: "#2d1b4e" },
  answerLabel: { color: "#888", fontSize: 12, marginBottom: 4 },
  answerValue: { color: "#FFD700", fontSize: 15, fontWeight: "bold" },
  karaoke: { backgroundColor: "#1a0a2e", margin: 16, padding: 12, borderRadius: 12 },
  karaokeText: { color: "#d8b4fe", fontSize: 14, textAlign: "center" },
  editBtn: { backgroundColor: "#2d1b4e", margin: 16, padding: 14, borderRadius: 12, alignItems: "center" },
  editBtnText: { color: "#a855f7", fontSize: 16 },
  logoutBtn: { marginHorizontal: 16, marginBottom: 40, padding: 14, borderRadius: 12, alignItems: "center", borderWidth: 1, borderColor: "#ef4444" },
  logoutText: { color: "#ef4444", fontSize: 16 },
});
