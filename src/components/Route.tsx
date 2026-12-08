import { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  Alert,
  useWindowDimensions,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ChevronLeft, Plus, TriangleAlert } from 'lucide-react-native';
import { Map, Camera, Marker } from '@maplibre/maplibre-react-native';
import type { CameraRef } from '@maplibre/maplibre-react-native';

import { getCurrentLocation } from '../functions/requestLocation';
import type { Hospital } from '../functions/fetchHospitals';
import { getRoutes, type RouteResult } from '../functions/getRoute';
import ConnectivityPill from './ConnectivityPill';
import { colors, radius } from '../theme';

type Coordinates = { latitude: number; longitude: number };

function RouteScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();

  const hospital: Hospital | undefined = route.params?.hospital;
  const [origin, setOrigin] = useState<Coordinates | null>(route.params?.origin ?? null);
  const [result, setResult] = useState<RouteResult | null>(null);
  const [selectedId, setSelectedId] = useState('');
  const cameraRef = useRef<CameraRef>(null);

  const mapHeight = Math.round(Math.min(430, height * 0.5));

  // Use the location passed from the hospitals page, or ask for it again.
  useEffect(() => {
    if (origin) return;
    let cancelled = false;
    (async () => {
      try {
        const position = await getCurrentLocation();
        if (!cancelled && position) {
          setOrigin({ latitude: position.coords.latitude, longitude: position.coords.longitude });
        }
      } catch (err) {
        console.warn('Route: location request failed:', err);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [origin]);

  // Ask the routing module for routes (placeholder until the pathfinding is connected).
  useEffect(() => {
    if (!origin || !hospital) return;
    let cancelled = false;
    (async () => {
      try {
        const r = await getRoutes(origin, { latitude: hospital.lat, longitude: hospital.lng });
        if (cancelled) return;
        setResult(r);
        setSelectedId(r.selectedId);
      } catch (err) {
        console.warn('Route: getRoutes failed:', err);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [origin, hospital]);

  // Frame both the user and the hospital on the map.
  useEffect(() => {
    if (!origin || !hospital) return;
    try {
      const west = Math.min(origin.longitude, hospital.lng);
      const east = Math.max(origin.longitude, hospital.lng);
      const south = Math.min(origin.latitude, hospital.lat);
      const north = Math.max(origin.latitude, hospital.lat);
      (cameraRef.current as any)?.fitBounds?.([west, south, east, north], {
        padding: { top: 120, right: 60, bottom: 90, left: 60 },
        duration: 800,
      });
    } catch (err) {
      console.warn('Route: fitBounds failed:', err);
    }
  }, [origin, hospital]);

  if (!hospital) {
    return (
      <View style={[styles.screen, styles.center, { paddingTop: insets.top }]}>
        <Text style={styles.subText}>No hospital selected.</Text>
        <Pressable onPress={() => navigation.goBack()} style={styles.backLink}>
          <Text style={styles.backLinkText}>Go back</Text>
        </Pressable>
      </View>
    );
  }

  const selected = result?.options.find((o) => o.id === selectedId) ?? null;

  function startNavigation() {
    // TODO (teammate): start turn-by-turn navigation using the selected route.
    Alert.alert('Start navigation', 'Navigation will be connected once the pathfinding module is ready.');
  }

  return (
    <View style={styles.screen}>
      {/* MAP */}
      <View style={[styles.mapWrap, { height: mapHeight }]}>
        <Map style={styles.map} mapStyle="https://tiles.openfreemap.org/styles/liberty">
          <Camera
            ref={cameraRef}
            initialViewState={{ center: [hospital.lng, hospital.lat], zoom: 13 }}
          />

          {/* TODO (teammate): draw the selected route's coordinates as a line here. */}

          {origin && (
            <Marker key="you" lngLat={[origin.longitude, origin.latitude]}>
              <View style={styles.markerBox}>
                <View style={styles.mapLabel}>
                  <Text style={styles.mapLabelText}>You</Text>
                </View>
                <View style={styles.youHalo}>
                  <View style={styles.youDot} />
                </View>
              </View>
            </Marker>
          )}

          <Marker key="hospital" lngLat={[hospital.lng, hospital.lat]}>
            <View style={styles.markerBox}>
              <View style={styles.mapLabel}>
                <Text style={styles.mapLabelText} numberOfLines={1}>
                  {hospital.name}
                </Text>
              </View>
              <View style={styles.hospitalPin}>
                <Plus size={16} color="#FFFFFF" />
              </View>
            </View>
          </Marker>
        </Map>

        {/* Back + status */}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          onPress={() => navigation.goBack()}
          style={({ pressed }) => [
            styles.backButton,
            { top: insets.top + 8 },
            pressed && { opacity: 0.75 },
          ]}
        >
          <ChevronLeft size={22} color={colors.navy} />
        </Pressable>
        <View style={[styles.pillWrap, { top: insets.top + 16 }]}>
          <ConnectivityPill online />
        </View>

        {/* Legend */}
        <View style={styles.legend}>
          <View style={styles.legendRow}>
            <View style={styles.legendSolid} />
            <Text style={styles.legendText}>Fastest route</Text>
          </View>
          <View style={styles.legendRow}>
            <View style={styles.legendDots}>
              <View style={styles.legendDot} />
              <View style={styles.legendDot} />
              <View style={styles.legendDot} />
            </View>
            <Text style={styles.legendText}>Heavy traffic</Text>
          </View>
        </View>
      </View>

      {/* ROUTE SHEET */}
      <ScrollView
        style={styles.sheet}
        contentContainerStyle={[styles.sheetContent, { paddingBottom: insets.bottom + 34 }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.grabberRow}>
          <View style={styles.grabber} />
        </View>

        <View style={{ gap: 2 }}>
          <Text style={styles.hospitalName}>{hospital.name}</Text>
          <Text style={styles.subText}>{hospital.address || 'Address not available'}</Text>
        </View>

        {selected ? (
          <>
            <View style={styles.etaRow}>
              <Text style={styles.etaTime}>{selected.durationMin} min</Text>
              <View style={{ gap: 1 }}>
                <Text style={styles.etaDistance}>
                  {selected.distanceKm.toFixed(1)} km · {selected.summary}
                </Text>
                {result?.liveTraffic && <Text style={styles.etaNote}>Live traffic on</Text>}
              </View>
            </View>

            {!!result?.trafficAlert && (
              <View style={styles.alert}>
                <TriangleAlert size={18} color={colors.warning} />
                <Text style={styles.alertText}>{result.trafficAlert}</Text>
              </View>
            )}

            {result?.options.map((o) => {
              const isSelected = o.id === selectedId;
              return (
                <Pressable
                  key={o.id}
                  accessibilityRole="button"
                  accessibilityState={{ selected: isSelected }}
                  onPress={() => setSelectedId(o.id)}
                  style={[styles.option, isSelected && styles.optionSelected]}
                >
                  <View style={{ flex: 1, gap: 1 }}>
                    <Text style={styles.optionTitle}>{o.title}</Text>
                    <Text style={styles.optionSub}>{o.description}</Text>
                  </View>
                  <Text style={[styles.optionTime, isSelected && { color: colors.teal }]}>
                    {o.durationMin} min
                  </Text>
                </Pressable>
              );
            })}
          </>
        ) : (
          <Text style={styles.subText}>
            {origin ? 'Finding routes...' : 'Waiting for your location...'}
          </Text>
        )}

        <Pressable
          accessibilityRole="button"
          onPress={startNavigation}
          style={({ pressed }) => [styles.startBtn, pressed && { opacity: 0.9 }]}
        >
          <Text style={styles.startText}>Start navigation</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  center: { alignItems: 'center', justifyContent: 'center', gap: 12 },

  mapWrap: { overflow: 'hidden', backgroundColor: '#E8E4D8' },
  map: { width: '100%', height: '100%' },

  backButton: {
    position: 'absolute',
    left: 16,
    width: 44,
    height: 44,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillWrap: { position: 'absolute', right: 16 },

  // Marker content is centred on the coordinate; the label sits above the pin.
  markerBox: { width: 170, height: 96, alignItems: 'center', justifyContent: 'center' },
  mapLabel: {
    position: 'absolute',
    top: 6,
    maxWidth: 170,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    elevation: 3,
    shadowColor: '#12263F',
    shadowOpacity: 0.18,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
  },
  mapLabelText: { fontSize: 12, fontWeight: '600', color: colors.navy },
  youHalo: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(37,99,235,0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  youDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#2563EB',
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
  hospitalPin: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.primary,
    borderWidth: 3,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  legend: {
    position: 'absolute',
    left: 16,
    bottom: 44,
    gap: 6,
    padding: 10,
    borderRadius: 12,
    backgroundColor: colors.surface,
    elevation: 3,
    shadowColor: '#12263F',
    shadowOpacity: 0.18,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
  },
  legendRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  legendSolid: { width: 24, height: 4, borderRadius: 2, backgroundColor: colors.teal },
  legendDots: { width: 24, flexDirection: 'row', justifyContent: 'space-between' },
  legendDot: { width: 4, height: 4, borderRadius: 2, backgroundColor: colors.primary },
  legendText: { fontSize: 12, fontWeight: '500', color: colors.navy },

  sheet: {
    flex: 1,
    marginTop: -28,
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.large,
    borderTopRightRadius: radius.large,
    overflow: 'hidden',
  },
  sheetContent: { paddingTop: 12, paddingHorizontal: 20, gap: 12 },
  grabberRow: { alignItems: 'center' },
  grabber: { width: 40, height: 4, borderRadius: 2, backgroundColor: colors.border },

  hospitalName: { fontSize: 18, fontWeight: '700', color: colors.navy },
  subText: { fontSize: 13, color: colors.muted },

  etaRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  etaTime: { fontSize: 32, fontWeight: '700', color: colors.teal },
  etaDistance: { fontSize: 14, fontWeight: '600', color: colors.navy },
  etaNote: { fontSize: 12, color: colors.muted },

  alert: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    padding: 12,
    borderRadius: 14,
    backgroundColor: colors.warningSoft,
  },
  alertText: { flex: 1, fontSize: 14, lineHeight: 17, color: colors.warning },

  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: 14,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  optionSelected: { backgroundColor: colors.tealSoft, borderWidth: 2, borderColor: colors.teal },
  optionTitle: { fontSize: 14, fontWeight: '600', color: colors.navy },
  optionSub: { fontSize: 12, color: colors.muted },
  optionTime: { fontSize: 16, fontWeight: '700', color: colors.navy },

  startBtn: {
    height: 54,
    borderRadius: radius.button,
    backgroundColor: colors.teal,
    alignItems: 'center',
    justifyContent: 'center',
  },
  startText: { fontSize: 16, fontWeight: '600', color: '#FFFFFF' },

  backLink: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 12, backgroundColor: colors.tealSoft },
  backLinkText: { fontSize: 13, fontWeight: '700', color: colors.teal },
});

export default RouteScreen;