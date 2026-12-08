// ─────────────────────────────────────────────────────────────────────────────
// PLACEHOLDER — the pathfinding / live-traffic logic is NOT built here.
// Your teammate replaces the body of getRoutes() with the real algorithm.
// The Route screen only depends on the types below, so nothing else has to change.
// ─────────────────────────────────────────────────────────────────────────────

export type LngLat = [number, number]; // [longitude, latitude]

export type RouteOption = {
  id: string;
  title: string; // e.g. "Fastest now", "Shortest distance"
  description: string; // e.g. "3.9 km · avoids heavy traffic"
  distanceKm: number;
  durationMin: number;
  summary: string; // shown next to the distance in the header, e.g. "alternate route"
  coordinates?: LngLat[]; // the path to draw on the map (not drawn yet)
};

export type RouteResult = {
  options: RouteOption[];
  selectedId: string;
  trafficAlert: string | null; // yellow warning card; null hides it
  liveTraffic: boolean;
};

export async function getRoutes(
  _origin: { latitude: number; longitude: number },
  _destination: { latitude: number; longitude: number }
): Promise<RouteResult> {
  // Sample data copied from the Figma prototype so the screen can be reviewed.
  return {
    selectedId: 'fastest',
    liveTraffic: true,
    trafficAlert: 'Heavy traffic on the shortest route (+7 min). A faster alternate route is selected.',
    options: [
      {
        id: 'fastest',
        title: 'Fastest now',
        description: '3.9 km · avoids heavy traffic',
        distanceKm: 3.9,
        durationMin: 9,
        summary: 'alternate route',
      },
      {
        id: 'shortest',
        title: 'Shortest distance',
        description: '3.4 km · slow traffic',
        distanceKm: 3.4,
        durationMin: 16,
        summary: 'shortest route',
      },
    ],
  };
}