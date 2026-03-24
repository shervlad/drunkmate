import { useCallback, useEffect, useRef, useState } from "react";
import {
  View, Text, StyleSheet, FlatList, TextInput,
  TouchableOpacity, KeyboardAvoidingView, Platform, ActivityIndicator,
} from "react-native";
import { useLocalSearchParams } from "expo-router";
import { getMessages, sendMessage as apiSend } from "../../services/api";
import { useAuthStore } from "../../stores/authStore";
import { createChatWS } from "../../services/websocket";
import type { MessageResponse } from "../../types";

export default function ChatScreen() {
  const { matchId } = useLocalSearchParams<{ matchId: string }>();
  const { userId } = useAuthStore();
  const [messages, setMessages] = useState<MessageResponse[]>([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const flatListRef = useRef<FlatList>(null);
  const wsRef = useRef(createChatWS(matchId));

  const loadMessages = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getMessages(matchId);
      setMessages(res.data);
    } catch {}
    finally { setLoading(false); }
  }, [matchId]);

  useEffect(() => {
    loadMessages();
    const ws = wsRef.current;
    ws.connect();

    const unsub = ws.addHandler((data: any) => {
      if (data.type === "new_message" && data.match_id === matchId) {
        setMessages((prev) => [...prev, data.message as MessageResponse]);
      }
    });

    return () => {
      unsub();
      ws.disconnect();
    };
  }, [matchId, loadMessages]);

  const handleSend = async () => {
    if (!text.trim()) return;
    const content = text.trim();
    setText("");
    setSending(true);
    try {
      // Send via REST as fallback; WS will broadcast to other user
      const res = await apiSend(matchId, content);
      setMessages((prev) => [...prev, res.data]);
    } catch {
      setText(content);
    } finally {
      setSending(false);
    }
  };

  if (loading) return <View style={styles.center}><ActivityIndicator size="large" color="#FFD700" /></View>;

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <FlatList
        ref={flatListRef}
        data={messages}
        keyExtractor={(m) => m.id}
        onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
        renderItem={({ item }) => {
          const mine = item.sender_id === userId;
          return (
            <View style={[styles.bubble, mine ? styles.myBubble : styles.theirBubble]}>
              <Text style={[styles.bubbleText, mine && styles.myBubbleText]}>{item.content}</Text>
            </View>
          );
        }}
        contentContainerStyle={styles.messageList}
      />
      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          value={text}
          onChangeText={setText}
          placeholder="Say something drunk..."
          placeholderTextColor="#555"
          onSubmitEditing={handleSend}
          returnKeyType="send"
        />
        <TouchableOpacity style={styles.sendBtn} onPress={handleSend} disabled={sending}>
          <Text style={styles.sendText}>🥂</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0d0d1a" },
  center: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: "#0d0d1a" },
  messageList: { padding: 16, gap: 8 },
  bubble: {
    maxWidth: "75%", padding: 12, borderRadius: 16,
    backgroundColor: "#1a0a2e", alignSelf: "flex-start",
  },
  myBubble: { alignSelf: "flex-end", backgroundColor: "#6B21A8" },
  bubbleText: { color: "#ccc", fontSize: 15 },
  myBubbleText: { color: "#fff" },
  inputRow: { flexDirection: "row", padding: 12, gap: 10, borderTopWidth: 1, borderTopColor: "#1a0a2e" },
  input: {
    flex: 1, backgroundColor: "#1a1a2e", color: "#fff",
    borderRadius: 20, paddingHorizontal: 16, paddingVertical: 10,
    borderWidth: 1, borderColor: "#333", fontSize: 15,
  },
  sendBtn: { width: 46, height: 46, borderRadius: 23, backgroundColor: "#6B21A8", alignItems: "center", justifyContent: "center" },
  sendText: { fontSize: 20 },
});
