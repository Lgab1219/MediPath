import { useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ChevronRight, Download, HospitalIcon, MapPin, Plus } from 'lucide-react-native';
import { Map, Camera, Marker } from '@maplibre/maplibre-react-native';
import type { CameraRef } from '@maplibre/maplibre-react-native';

import { getCurrentLocation } from '../functions/requestLocation';
import { fetchNearbyHospitals, type Hospital } from '../functions/fetchHospitals';
import { loadHospitalCache, saveHospitalCache } from '../functions/hospitalCache';
import BottomNav from './BottomNav';
import ConnectivityPill from './ConnectivityPill';
import { colors, radius } from '../theme';

type Coordinates = { latitude: number; longitude: number };

// Distance between two coordinates in kilometers (Haversine).
function calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function HospitalMap() {
  const [coords, setCoords] = useState<Coordinates | null>(null);
  const [hospitals, setHospitals] = useState<Hospital[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  // Last saved list + where it was saved, so the list shows instantly and works offline.
  const [fromCache, setFromCache] = useState(false);
  const [cacheOrigin, setCacheOrigin] = useState<Coordinates | null>(null);
  const hospitalsRef = useRef<Hospital[]>([]);
  hospitalsRef.current = hospitals;

  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const insets = useSafeAreaInsets();
  const fullName: string = route.params?.full_name || 'User';
  const cameraRef = useRef<CameraRef>(null);

  // 0. Show the last saved list immediately while GPS and the network catch up.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const cache = await loadHospitalCache();
      if (cancelled || !cache) return;
      if (hospitalsRef.current.length > 0) return; // fresh data already arrived
      setHospitals(cache.hospitals);
      setCacheOrigin({ latitude: cache.lat, longitude: cache.lng });
      setFromCache(true);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // 1. Get the user's current location.
  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const position = await getCurrentLocation();
        if (cancelled) return;

        if (!position) {
          setError('Unable to get your current location. Please enable GPS and location permissions.');
          return;
        }
        const { latitude, longitude } = position.coords;
        setCoords({ latitude, longitude });
      } catch (err) {
        console.warn('Location request failed:', err);
        if (!cancelled) setError('Unable to get your current location.');
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  // 2. Move the map and fetch hospitals once coordinates are ready.
  useEffect(() => {
    if (!coords) return;
    const { latitude, longitude } = coords;
    let cancelled = false;

    // If the saved list is from somewhere far away (> 3 km), don't show it as "nearby".
    if (cacheOrigin && calculateDistance(latitude, longitude, cacheOrigin.latitude, cacheOrigin.longitude) > 3) {
      setHospitals([]);
      setFromCache(false);
      setCacheOrigin(null);
    }

    cameraRef.current?.flyTo({ center: [longitude, latitude], zoom: 12.5, duration: 1000 });

    (async () => {
      try {
        setLoading(true);
        setError('');

        const results = await fetchNearbyHospitals(latitude, longitude);
        if (cancelled) return;

        const nearest = [...results]
          .map((h) => ({ h, d: calculateDistance(latitude, longitude, h.lat, h.lng) }))
          .sort((a, b) => a.d - b.d)
          .slice(0, 5)
          .map((x) => x.h);

        setHospitals(nearest);
        setFromCache(false);
        setCacheOrigin(null);
        saveHospitalCache(latitude, longitude, nearest);
      } catch (err) {
        console.warn('Hospital fetch failed:', err);
        if (!cancelled) setError('Unable to load nearby hospitals. Check your internet connection.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [coords]);

  const distances = useMemo(() => {
    const out: Record<string, number> = {};
    const origin = coords ?? cacheOrigin;
    if (!origin) return out;
    hospitals.forEach((h) => {
      out[h.id] = calculateDistance(origin.latitude, origin.longitude, h.lat, h.lng);
    });
    return out;
  }, [coords, cacheOrigin, hospitals]);

  const retry = () => {
    setError('');
    setCoords(null);
    setReloadKey((k) => k + 1);
  };

  function openRoute(hospital: Hospital) {
    navigation.navigate('Route', {
      hospital,
      origin: coords ?? cacheOrigin,
      full_name: fullName,
    });
  }

  const hasList = hospitals.length > 0;
  const offline = fromCache || !!error;

  return (
    <View style={styles.screen}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[styles.scrollContent, { paddingTop: insets.top + 8 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={styles.title}>Nearest Hospitals</Text>
            <Text style={styles.subtitle}>Sorted by distance from you</Text>
          </View>
          <ConnectivityPill online={!offline} />
        </View>

        <View style={styles.content}>
          {/* Map */}
          <View style={styles.mapBox}>
            <Map style={styles.map} mapStyle="https://tiles.openfreemap.org/styles/liberty">
              <Camera ref={cameraRef} initialViewState={{ center: [121.0583, 13.7565], zoom: 12 }} />

              {coords && (
                <Marker key="user-location" lngLat={[coords.longitude, coords.latitude]}>
                  <View style={styles.youHalo}>
                    <View style={styles.youDot} />
                  </View>
                </Marker>
              )}

              {hospitals.map((h) => (
                <Marker key={h.id} lngLat={[h.lng, h.lat]}>
                  <View style={styles.pin}>
                    <Plus size={16} color="#FFFFFF" />
                  </View>
                </Marker>
              ))}
            </Map>
          </View>

          {/* Count + status */}
          {hasList ? (
            <Text style={styles.count}>
              {hospitals.length} {hospitals.length === 1 ? 'facility' : 'facilities'} found
            </Text>
          ) : null}
          {loading && !hasList && <Text style={styles.statusText}>Finding nearby hospitals...</Text>}
          {!coords && !error && !hasList && <Text style={styles.statusText}>Waiting for your location...</Text>}
          {!loading && !error && coords && !hasList && (
            <Text style={styles.statusText}>No hospitals found within 10 km of your location.</Text>
          )}
          {!!error && !hasList && <Text style={styles.errorText}>{error}</Text>}
          {!!error && hasList && (
            <Text style={styles.statusText}>Showing your last saved results. Couldn't refresh right now.</Text>
          )}
          {(!!error || (!loading && coords && !hasList)) && (
            <Pressable onPress={retry} style={styles.retryBtn}>
              <Text style={styles.retryText}>Try again</Text>
            </Pressable>
          )}

          {/* Hospital cards */}
          {hospitals.map((h) => {
            const d = distances[h.id];
            return (
              <Pressable
                key={h.id}
                accessibilityRole="button"
                accessibilityLabel={`${h.name}. Open route.`}
                onPress={() => openRoute(h)}
                style={({ pressed }) => [styles.card, pressed && { opacity: 0.85 }]}
              >
                <View style={styles.iconBox}>
                  <HospitalIcon size={26} color={colors.primary} />
                </View>

                <View style={{ flex: 1, gap: 4 }}>
                  <Text style={styles.name}>{h.name}</Text>
                  {!!h.address && <Text style={styles.address}>{h.address}</Text>}
                  <View style={styles.chips}>
                    <View style={styles.distanceChip}>
                      <MapPin size={12} color={colors.teal} />
                      <Text style={styles.distanceText}>
                        {d !== undefined ? `${d.toFixed(1)} km` : '— km'}
                      </Text>
                    </View>
                  </View>
                </View>

                <ChevronRight size={20} color={colors.muted} />
              </Pressable>
            );
          })}

          {/* Saved-on-phone banner */}
          {hasList && (
            <View style={styles.banner}>
              <Download size={18} color={colors.success} />
              <Text style={styles.bannerText}>
                Hospital list is saved on this phone. Distances are straight-line estimates.
              </Text>
            </View>
          )}
        </View>
      </ScrollView>

      <BottomNav active="Hospitals" fullName={fullName} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  scrollContent: { paddingBottom: 24 },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    paddingHorizontal: 20,
    paddingVertical: 8,
  },
  title: { fontSize: 24, fontWeight: '700', color: colors.navy },
  subtitle: { fontSize: 13, color: colors.muted },

  content: { paddingHorizontal: 16, paddingVertical: 6, gap: 10 },

  mapBox: { height: 190, borderRadius: 20, overflow: 'hidden', backgroundColor: '#E8E4D8' },
  map: { width: '100%', height: '100%' },
  pin: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.primary,
    borderWidth: 3,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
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

  count: { fontSize: 13, fontWeight: '600', color: colors.muted },
  statusText: { fontSize: 12, color: colors.muted },
  errorText: { fontSize: 12, color: '#D92D20' },
  retryBtn: {
    alignSelf: 'flex-start',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: colors.tealSoft,
  },
  retryText: { fontSize: 12, fontWeight: '700', color: colors.teal },

  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 18,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: { fontSize: 15, fontWeight: '600', color: colors.navy },
  address: { fontSize: 12, color: colors.muted },
  chips: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  distanceChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    backgroundColor: colors.tealSoft,
  },
  distanceText: { fontSize: 12, fontWeight: '600', color: colors.teal },

  banner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    padding: 12,
    borderRadius: 14,
    backgroundColor: colors.successSoft,
  },
  bannerText: { flex: 1, fontSize: 13, lineHeight: 17, color: colors.navy },
});

export default HospitalMap;