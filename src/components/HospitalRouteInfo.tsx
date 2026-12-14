import { View, Text, StyleSheet, Pressable, FlatList, Linking } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { colors } from '../theme';
import { ChevronLeft, ChevronRight, HospitalIcon, MapPin } from 'lucide-react-native';
import { Map as MapLibreMap, Camera, Marker, GeoJSONSource, Layer } from '@maplibre/maplibre-react-native';
import { getCurrentLocation } from '../functions/requestLocation';
import { useState, useRef, useEffect } from 'react';
import { fetchNearbyHospitals } from '../functions/fetchHospitals';
import loadCache, { saveCache } from '../functions/loadCache';
import type { StaticScreenProps } from '@react-navigation/native';

import type { CameraRef, MapRef } from '@maplibre/maplibre-react-native';
import type { Hospital } from '../functions/fetchHospitals';

import { fetchRoute } from "../functions/fetchRoute";
import type { Route } from "../functions/fetchRoute";

type Props = StaticScreenProps<{ hospital: Hospital, coords?: { latitude: number; longitude: number } | null }>;

function HospitalRouteInfo({ route }: Props) {

    const navigation = useNavigation();

    const [routeInfo, setRouteInfo] = useState<Route | null>(null);
    const [status, setStatus] = useState<"loading" | "success" | "error">("loading");

    const cameraRef = useRef<CameraRef>(null);
    const mapRef = useRef<MapRef>(null);

    useEffect(() => {
      let cancelled = false;
      setStatus("loading");

      fetchRoute({ latitude: route.params.coords?.latitude as number, longitude: route.params.coords?.longitude as number }, 
        { latitude: route.params.hospital?.lat as number, longitude: route.params.hospital?.lng as number }).then((route) => {
          if (cancelled) return;
          
          setRouteInfo(route);
          setStatus(route ? "success" : "error");
      });

      return () => { cancelled = true; };
    }, [route.params.coords?.latitude, route.params.coords?.longitude, route.params.hospital?.id]);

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
            </View>

            <View style={styles.mapContainer}>
              <MapLibreMap style={styles.map} mapStyle="https://tiles.openfreemap.org/styles/liberty" ref={mapRef}>
                <Camera ref={cameraRef} initialViewState={{ center: [route.params.hospital?.lng as number, route.params.hospital?.lat as number], zoom: 12 }} />

                {route.params.coords && (
                  <Marker lngLat={[ route.params.coords.longitude, route.params.coords.latitude ]}>
                    <View style={styles.youPin} />
                  </Marker>
                )}

                {route.params.hospital && (
                  <Marker lngLat={[route.params.hospital.lng, route.params.hospital.lat]}>
                    <View style={styles.pin} />
                  </Marker>
                )}

                { routeInfo && (
                  <GeoJSONSource 
                  id="route" 
                  data={{
                    type: "Feature",
                    properties: {},
                    geometry: { type:"LineString", coordinates: routeInfo.coordinates },
                  }}
                  >
                    <Layer
                      id="route-line"
                      type="line"
                      paint={{ "line-color": "#0A7476", "line-width": 5 }}
                      layout={{ "line-cap": "round", "line-join": "round" }}
                    />
                  </GeoJSONSource>
                ) }
              </MapLibreMap>

              <View style={styles.sectionContainer}>
                { status === "loading" && <Text>Finding route...</Text> }
                { status === "success" && routeInfo && (
                  <Text>{routeInfo.distanceKm.toFixed(1)}</Text>
                ) }
                { status === "error" && (
                  <Text>Couldn't load the route. Try again.</Text>
                ) }

                <Pressable onPress={() => Linking.openURL(`google.navigation:q=${route.params.hospital?.lat},${route.params.hospital?.lng}`)} style={styles.navigateButton}>
                    <Text style={{ color: "#FFFFFF" }}>Start Navigation</Text>
                </Pressable>
              </View>
            </View>
        </View>
    )
}

const styles = StyleSheet.create({

  navigateButton: {
    backgroundColor: "#0A7476",
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
  },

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

export default HospitalRouteInfo;