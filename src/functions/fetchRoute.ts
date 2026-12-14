export type Route = {
  coordinates: [number, number][]; // [lng, lat]
  distanceKm: number;
  durationMin: number;
};

type OsrmResponse = {
  code: string;
  routes?: {
    distance: number; // meters
    duration: number; // seconds
    geometry: { type: "LineString"; coordinates: [number, number][] };
  }[];
};

export async function fetchRoute(
    from: { latitude: number; longitude: number },
    to: { latitude: number; longitude: number }
): Promise<Route | null> {

    const url = `https://router.project-osrm.org/route/v1/driving/` + `${from.longitude},${from.latitude};${to.longitude},${to.latitude}`
    + `?overview=full&geometries=geojson`;

    // Set a timer when application fetches through OSRM API. If the request takes longer than 15 seconds, abort it and return null.
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);

    try {
        const response = await fetch(url, { signal: controller.signal as any });
        if (!response.ok) return null;

        const data = (await response.json()) as OsrmResponse;
        const route = data.routes?.[0];
        if (data.code !== "Ok" || !route) return null;

        return {
            coordinates: route.geometry.coordinates,
            distanceKm: route.distance / 1000,
            durationMin: Math.round(route.duration / 60),
        };
    } catch {
        return null;
    } finally {
        clearTimeout(timer);
    }

}