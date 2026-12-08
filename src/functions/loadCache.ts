import { createAsyncStorage } from "@react-native-async-storage/async-storage";
import { Hospital, fetchNearbyHospitals } from "./fetchHospitals";
import distanceKm from "./distanceKm";

type HospitalCache = { lat: number; lng: number; fetchedAt: number; hospitals: Hospital[] };

const CACHE_KEY = "hospitals:cache";
const MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000; // 7 days
const REFETCH_DISTANCE_KM = 2.5; // half the radius
const FETCH_RADUIS_M = 5000;

export const storage = createAsyncStorage("hospitalDB");

export default async function loadCache(): Promise<HospitalCache | null> {
    try {
        const raw = await storage.getItem(CACHE_KEY);
        return raw ? (JSON.parse(raw) as HospitalCache) : null;
    } catch {
        console.log("Failed to load hospital cache");
        return null;
    }
}

export async function loadHospitals(lat: number, lng: number): Promise<Hospital[]> {
    const cache = await loadCache();

    const isFresh = cache && Date.now() - cache.fetchedAt < MAX_AGE_MS && distanceKm(lat, lng, cache.lat, cache.lng) < REFETCH_DISTANCE_KM;

    if (isFresh) {
        console.log("Using cached hospitals");
        return cache.hospitals;
    }

    try {
        const hospitals = await fetchNearbyHospitals(lat, lng, FETCH_RADUIS_M);
        await saveCache({ lat, lng, fetchedAt: Date.now(), hospitals });
        console.log("Fetched and saved hospitals to cache");
        return hospitals;
    } catch (error) {
        console.error("Failed to fetch hospitals:", error);
        return cache?.hospitals ?? [];
    }
}

async function saveCache(cache: HospitalCache) {
    try {
        await storage.setItem(CACHE_KEY, JSON.stringify(cache));
    } catch {
        console.log("Failed to save hospital cache");
    }
}