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
            </View>

            <View style={styles.sectionContainer}>
              <View style={styles.hospitalDescContainer}>
                <Text style={styles.headerText}>{route.params.hospital?.name}</Text>
                <Text>{route.params.hospital?.address || "No address available"}</Text>
              </View>

              { status === "loading" && <Text>Finding route...</Text> }
              { status === "success" && routeInfo && (
                <View style={styles.hospitalRouteDescContainer}>
                  <Text style={styles.headerText}>{routeInfo.durationMin} min</Text>
                  <Text style={{ textAlignVertical: "bottom" }}>{routeInfo.distanceKm.toFixed(1)} km</Text>
                </View>
              ) }
              { status === "error" && (
                <Text>Couldn't load the route. Try again.</Text>
              ) }
              <Pressable onPress={() => Linking.openURL(`google.navigation:q=${route.params.hospital?.lat},${route.params.hospital?.lng}`)} style={styles.navigateButton}>
                  <Text style={{ color: "#FFFFFF" }}>Start Navigation</Text>
              </Pressable>
            </View>
        </View>
    )
}

const styles = StyleSheet.create({

  hospitalDescContainer: {
    paddingVertical: 10
  },

  hospitalRouteDescContainer: {
    flexDirection: "row",
    paddingVertical: 10,
    columnGap: 5,
  },

  navigateButton: {
    backgroundColor: "#0A7476",
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
  },

  youPin: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: "#2563EB", // blue, to tell it apart from hospital pins
    borderWidth: 2,
    borderColor: "white",
    zIndex: 1,
  },

  header: { 
    minHeight: 64, 
    paddingHorizontal: 20, 
    marginVertical: 25,
    flexDirection: "row", 
    alignItems: "center",
    gap: 12,
    zIndex: 2,
    backgroundColor: "transparent",
    position: "absolute",
  },

  headerText: { 
    fontSize: 24, 
    fontWeight: "800", 
    color: colors.navy,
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
    height: 500,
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
    zIndex: 1,
  },

  sectionContainer: {
    flex: 1,
    marginVertical: 100,
    width: 355,
    height: 350,
    padding: 15,
    zIndex: 3,
    borderTopLeftRadius: 15,
    borderTopRightRadius: 15,
    position: "absolute",
    top: 400,
    backgroundColor: "#FFFFFF",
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