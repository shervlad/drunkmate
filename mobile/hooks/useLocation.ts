import { useEffect, useRef, useState } from "react";
import * as Location from "expo-location";
import { updateLocation } from "../services/api";

export function useLocation() {
  const [coords, setCoords] = useState<{ latitude: number; longitude: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    let sub: Location.LocationSubscription | null = null;

    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        setError("Location permission denied");
        return;
      }

      // Get initial position with timeout fallback
      let c: { latitude: number; longitude: number } | null = null;
      try {
        const loc = await Promise.race([
          Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }),
          new Promise<never>((_, reject) => setTimeout(() => reject(new Error("timeout")), 5000)),
        ]) as Location.LocationObject;
        c = { latitude: loc.coords.latitude, longitude: loc.coords.longitude };
        setCoords(c);
        updateLocation(c.latitude, c.longitude).catch(() => {});
      } catch {
        // Timed out or failed — watchPositionAsync will pick it up when GPS is ready
      }

      // Watch position
      sub = await Location.watchPositionAsync(
        { accuracy: Location.Accuracy.Balanced, timeInterval: 30000, distanceInterval: 50 },
        (loc) => {
          const c = { latitude: loc.coords.latitude, longitude: loc.coords.longitude };
          setCoords(c);
          updateLocation(c.latitude, c.longitude).catch(() => {});
        }
      );
    })();

    return () => {
      sub?.remove();
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  return { coords, error };
}
