import { View, Text, StyleSheet, Pressable, FlatList } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { colors } from '../theme';
import { ChevronLeft, ChevronRight, HospitalIcon, MapPin } from 'lucide-react-native';
import { Map as MapLibreMap, Camera, Marker } from '@maplibre/maplibre-react-native';
import { getCurrentLocation } from '../functions/requestLocation';
import { useState, useRef, useEffect } from 'react';
import { fetchNearbyHospitals } from '../functions/fetchHospitals';
import loadCache, { saveCache } from '../functions/loadCache';

import type { CameraRef, MapRef } from '@maplibre/maplibre-react-native';
import type { Hospital } from '../functions/fetchHospitals';

/*
const MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000; // 7 days
const CACHE_KEY = "hospitals:cache";
*/

function HospitalMap() {

  const [coords, setCoords] = useState<{ latitude: number; longitude: number } | null>(null);
  const [hospitals, setHospitals] = useState<Hospital[]>([]);

  const navigation = useNavigation();

  const cameraRef = useRef<CameraRef>(null);
  const mapRef = useRef<MapRef>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onFindHospitals() {
    if (!coords || loading) return; // no coords yet, or a request is already running

    setLoading(true);
    setError(null);
    try {
      const list = await fetchNearbyHospitals(coords.latitude, coords.longitude, 5000);
      if (list.length === 0) {
        setError("No hospitals found within 5 km.");
      } else {
        setHospitals(list);
        saveCache({ lat: coords.latitude, lng: coords.longitude, fetchedAt: Date.now(), hospitals: list });
        console.log("Fetched and saved hospitals to cache");
      }
    } catch (e) {
      console.warn("Hospital fetch failed", e);
      setError("Couldn't load hospitals. Try again.");
    } finally {
      setLoading(false);
    }
  }

  // Get location once
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const position = await getCurrentLocation();
      console.log("position:", position?.coords);
      if (cancelled || !position) return;
      setCoords({
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      });

      const cache = await loadCache();

      if (!cache) {
        console.log("No hospitals saved offline");
        return;
      } else {
        setHospitals(cache.hospitals);
        console.log("Loaded hospitals from cache");
      }
    })();
    return () => { cancelled = true; };
  }, []);

  // Move the camera once
  useEffect(() => {
    if (!coords) return;
    cameraRef.current?.flyTo({
      center: [coords.longitude, coords.latitude],
      zoom: 14,
      duration: 1000,
    });
  }, [coords]);

  function onHospitalPress(hospital: Hospital,) {
    if (!hospital) return;

    console.log("Navigating to HospitalRouteInfo for hospital:", hospital.name);
    console.log("Hospital details (lat & lng):", hospital.lat, hospital.lng);
    console.log("User coordinates (lat & lng):", coords?.latitude, coords?.longitude);

    navigation.navigate("HospitalRouteInfo", { hospital, coords: coords ?? null });
  }

    return (
        <View style={styles.appContainer}>

        <View style={styles.header}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Go back"
            onPress={() => navigation.goBack()}
            style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}
          >
            <ChevronLeft size={24} color={colors.primary} />
          </Pressable>

        <View>
            <Text style={styles.headerText}>Nearest Hospitals</Text>
            <Text style={styles.headerSubText}>Sorted by distance from you</Text>
        </View>

        </View>

        <View style={styles.mapContainer}>
          <MapLibreMap style={styles.map} mapStyle="https://tiles.openfreemap.org/styles/liberty" ref={mapRef}>
            <Camera ref={cameraRef} initialViewState={{ center: [121.0583, 13.7565], zoom: 12 }} />

            {coords && (
              <Marker lngLat={[coords.longitude, coords.latitude]}>
                <View style={styles.youPin} />
              </Marker>
            )}

            {hospitals.map((h) => (
              <Marker key={h.id} lngLat={[h.lng, h.lat]}>
                <View style={styles.pin} />
              </Marker>
            ))}
          </MapLibreMap>
        </View>

        <View style={styles.sectionContainer}>
          <Pressable onPress={onFindHospitals} style={styles.retryBtn}>
            <Text>Search Nearby Hospitals</Text>
          </Pressable>
                    {hospitals ? (
            <Text style={styles.count}>
              {hospitals.length} {hospitals.length === 1 ? 'facility' : 'facilities'} found
            </Text>
          ) : null}
          {loading && !hospitals && <Text style={styles.statusText}>Finding nearby hospitals...</Text>}
          {!coords && !error && !hospitals && <Text style={styles.statusText}>Waiting for your location...</Text>}
          {!loading && !error && coords && !hospitals && (
            <Text style={styles.statusText}>No hospitals found within 10 km of your location.</Text>
          )}
          {!!error && !hospitals && <Text style={styles.errorText}>{error}</Text>}
          {!!error && hospitals && (
            <Text style={styles.statusText}>Showing your last saved results. Couldn't refresh right now.</Text>
          )}
          {(!!error || (!loading && coords && !hospitals)) && (
            <Pressable onPress={() => {}} style={styles.retryBtn}>
              <Text style={styles.retryText}>Try again</Text>
            </Pressable>
          )}
          <FlatList
            style={styles.list}
            data={hospitals}
            keyExtractor={(h) => h.id}
            renderItem={({ item }) => (
              <Pressable
                accessibilityRole="button"
                onPress={() => onHospitalPress(item)}
                style={({ pressed }) => [styles.card, pressed && { opacity: 0.85 }]}
              >
                <View style={styles.iconBox}>
                  <HospitalIcon size={26} color={colors.primary} />
                </View>

                <View style={{ flex: 1, gap: 4 }}>
                  <Text style={styles.name}>{item.name}</Text>
                  <View style={styles.chips}>
                    <View style={styles.distanceChip}>
                      <MapPin size={12} color={colors.teal} />
                      <Text numberOfLines={2} ellipsizeMode="tail">{item.address}</Text>
                    </View>
                  </View>
                </View>

                <ChevronRight size={20} color={colors.muted} />
              </Pressable>
            )}
          />
        </View>

        </View>
    )
}

const styles = StyleSheet.create({
  count: { fontSize: 13, fontWeight: '600', color: colors.muted },

  statusText: { fontSize: 12, color: colors.muted },

  errorText: { fontSize: 12, color: '#D92D20', marginVertical: 12 },

  retryBtn: {
    alignSelf: 'flex-start',
    paddingHorizontal: 14,
    paddingVertical: 5,
    marginVertical: 12,
    borderRadius: 12,
    backgroundColor: colors.tealSoft,
  },
  retryText: { fontSize: 12, fontWeight: '700', color: colors.teal },

  name: { fontSize: 15, fontWeight: '600', color: colors.navy },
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

  youPin: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: "#2563EB", // blue, to tell it apart from hospital pins
    borderWidth: 2,
    borderColor: "white",
  },

  header: { 
    minHeight: 64, 
    paddingHorizontal: 4, 
    marginVertical: 15,
    flexDirection: "row", 
    alignItems: "center",
    gap: 12,
    zIndex: 2,
  },

  headerText: { 
    fontSize: 24, 
    fontWeight: "800", 
    color: colors.navy 
  },

  headerSubText: { 
    fontSize: 12, 
    color: colors.muted, 
    marginTop: 2 
  },

  appContainer: {
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: 24,
    textAlign: 'center',
  },

  map: { 
    flex: 1
  },

  list: {
    flex: 1,
  },

  mapContainer: { 
    height: 320,
    overflow: "hidden",
    zIndex: 1,
  },

  pin: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: "#E11D48",
    borderWidth: 2,
    borderColor: "white",
  },

  sectionContainer: {
    flex: 1,
    marginVertical: 10,
    padding: 8,
  },

  locationContainer: {
    flex: 1,
    flexDirection: 'row',
    marginVertical: 10,
    padding: 8,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E11D48",
    borderRadius: 10,
  },

  pressedBtn: {
    backgroundColor: '#a5231a',
    borderColor: '#D92D20',
    borderWidth: 1,
  },

  submitBtn: {
    flex: 1,
    width: '100%',
    padding: 20,
    borderRadius: 10,
    backgroundColor: '#D92D20',
    alignItems: 'center',
    marginBottom: 10,
  },

  backButton: {
    width: 44,
    height: 44,
    borderRadius: 999,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  
    pressed: { 
        opacity: 0.75 ,
  },

});

export default HospitalMap;