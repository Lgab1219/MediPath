import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Hospital } from './fetchHospitals';

const CACHE_KEY = 'nearbyHospitals:v1';
const MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

export type HospitalCache = {
  lat: number; // where the user was when this list was saved
  lng: number;
  savedAt: number;
  hospitals: Hospital[];
};

export async function loadHospitalCache(): Promise<HospitalCache | null> {
  try {
    const raw = await AsyncStorage.getItem(CACHE_KEY);
    if (!raw) return null;

    const cache = JSON.parse(raw) as HospitalCache;
    const valid =
      Array.isArray(cache.hospitals) &&
      cache.hospitals.length > 0 &&
      typeof cache.lat === 'number' &&
      typeof cache.lng === 'number' &&
      Date.now() - cache.savedAt < MAX_AGE_MS;

    return valid ? cache : null;
  } catch (err) {
    console.warn('Failed to read hospital cache:', err);
    return null;
  }
}

export async function saveHospitalCache(lat: number, lng: number, hospitals: Hospital[]) {
  if (hospitals.length === 0) return; // never overwrite a good list with an empty one
  try {
    const cache: HospitalCache = { lat, lng, savedAt: Date.now(), hospitals };
    await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(cache));
  } catch (err) {
    console.warn('Failed to save hospital cache:', err);
  }
}