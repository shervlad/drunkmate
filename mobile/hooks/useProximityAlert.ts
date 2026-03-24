import { useEffect } from "react";
import * as Haptics from "expo-haptics";
import { Alert } from "react-native";
import { proximityWS } from "../services/websocket";
import type { ProximityAlert } from "../types";

export function useProximityAlert() {
  useEffect(() => {
    proximityWS.connect();

    const unsubscribe = proximityWS.addHandler((data) => {
      const msg = data as ProximityAlert;
      if (msg.type !== "nearby_drunk") return;

      // Vibrate pattern: strong notification
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      // Second buzz for emphasis
      setTimeout(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy), 400);

      Alert.alert(
        "🍺 Kindred Drunk Nearby!",
        `${msg.message}\n\nSimilarity: ${Math.round(msg.similarity * 100)}%`,
        [{ text: "Cheers! 🥂" }]
      );
    });

    return () => {
      unsubscribe();
    };
  }, []);
}
