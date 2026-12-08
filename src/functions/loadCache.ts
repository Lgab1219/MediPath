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

export async function saveCache(cache: HospitalCache) {
    try {
        await storage.setItem(CACHE_KEY, JSON.stringify(cache));
    } catch {
        console.log("Failed to save hospital cache");
    }
}