import { useCallback, useEffect, useState } from "react";
import { View, Text, StyleSheet, ActivityIndicator } from "react-native";
import MapView, { Heatmap, Marker, PROVIDER_GOOGLE } from "react-native-maps";
import { getHeatmap } from "../../services/api";
import { useLocation } from "../../hooks/useLocation";
import type { HeatmapPoint } from "../../types";

export default function MapScreen() {
  const { coords } = useLocation();
  const [heatmapData, setHeatmapData] = useState<HeatmapPoint[]>([]);
  const [loading, setLoading] = useState(false);

  const loadHeatmap = useCallback(async () => {
    if (!coords) return;
    setLoading(true);
    try {
      const res = await getHeatmap(coords.latitude, coords.longitude);
      setHeatmapData(res.data);
    } catch {}
    finally { setLoading(false); }
  }, [coords]);

  useEffect(() => { loadHeatmap(); }, [loadHeatmap]);

  if (!coords) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#FFD700" />
        <Text style={styles.loadingText}>Getting location...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.header}>🗺️ Drunk Hotspots</Text>
      <Text style={styles.subtitle}>Where your kind of drunk gathers</Text>
      <MapView
        style={styles.map}
        provider={PROVIDER_GOOGLE}
        initialRegion={{
          latitude: coords.latitude,
          longitude: coords.longitude,
          latitudeDelta: 0.05,
          longitudeDelta: 0.05,
        }}
        customMapStyle={darkMapStyle}
      >
        {/* User location marker */}
        <Marker coordinate={{ latitude: coords.latitude, longitude: coords.longitude }} title="You are here">
          <View style={styles.myMarker}><Text style={{ fontSize: 24 }}>🍺</Text></View>
        </Marker>

        {/* Heatmap overlay */}
        {heatmapData.length > 0 && (
          <Heatmap
            points={heatmapData.map((p) => ({
              latitude: p.latitude,
              longitude: p.longitude,
              weight: p.weight,
            }))}
            opacity={0.7}
            radius={40}
            gradient={{
              colors: ["#3b0764", "#7c3aed", "#FFD700"],
              startPoints: [0.1, 0.5, 1.0],
              colorMapSize: 256,
            }}
          />
        )}

        {/* Top hotspot markers */}
        {heatmapData.slice(0, 5).map((p, i) => (
          <Marker
            key={i}
            coordinate={{ latitude: p.latitude, longitude: p.longitude }}
            title={`${p.count} drunks like you`}
          >
            <View style={styles.hotspotMarker}>
              <Text style={{ fontSize: 18 }}>🍻</Text>
              <Text style={styles.hotspotCount}>{p.count}</Text>
            </View>
          </Marker>
        ))}
      </MapView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0d0d1a" },
  center: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: "#0d0d1a" },
  header: { fontSize: 22, fontWeight: "bold", color: "#FFD700", textAlign: "center", paddingTop: 50, paddingBottom: 4 },
  subtitle: { color: "#aaa", textAlign: "center", marginBottom: 8, fontSize: 13 },
  loadingText: { color: "#aaa", marginTop: 12 },
  map: { flex: 1 },
  myMarker: { backgroundColor: "#1a0a2e", borderRadius: 20, padding: 4, borderWidth: 2, borderColor: "#FFD700" },
  hotspotMarker: {
    backgroundColor: "#1a0a2e", borderRadius: 8, padding: 4,
    alignItems: "center", borderWidth: 1, borderColor: "#a855f7",
  },
  hotspotCount: { color: "#FFD700", fontSize: 10, fontWeight: "bold" },
});

const darkMapStyle = [
  { elementType: "geometry", stylers: [{ color: "#1d2c4d" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#8ec3b9" }] },
  { elementType: "labels.text.stroke", stylers: [{ color: "#1a3646" }] },
  { featureType: "road", elementType: "geometry", stylers: [{ color: "#304a7d" }] },
  { featureType: "water", elementType: "geometry", stylers: [{ color: "#0e1626" }] },
  { featureType: "poi.park", elementType: "geometry", stylers: [{ color: "#1e3a2e" }] },
];
