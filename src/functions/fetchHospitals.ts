type OverpassElement = {
  type: 'node' | 'way' | 'relation';
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: {
    name?: string;
    [key: string]: string | undefined;
  };
};

type OverpassResponse = {
  elements: OverpassElement[];
  remark?: string;
};

export type Hospital = {
  id: string;
  name: string;
  lat: number;
  lng: number;
  address?: string;
};

// Public Overpass servers. All are asked at the same time; the first good answer wins.
const OVERPASS_ENDPOINTS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.osm.jp/api/interpreter',
  'https://overpass.private.coffee/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
];

const REQUEST_TIMEOUT_MS = 30000;

function sleep(ms: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms));
}

async function postQuery(
  endpoint: string,
  query: string,
  controller: AbortController
): Promise<OverpassResponse> {
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        Accept: 'application/json',
      },
      body: `data=${encodeURIComponent(query)}`,
      signal: controller.signal as unknown as RequestInit['signal'],
    });

    const text = await response.text();

    if (!response.ok) {
      throw new Error(`Overpass HTTP ${response.status} from ${endpoint}: ${text.slice(0, 150)}`);
    }

    // Busy/erroring servers often send an HTML or XML page instead of JSON.
    if (text.trimStart().startsWith('<')) {
      throw new Error(`Overpass returned non-JSON from ${endpoint}: ${text.slice(0, 150)}`);
    }

    const data = JSON.parse(text) as OverpassResponse;

    if (!Array.isArray(data.elements)) {
      throw new Error(`Overpass returned no elements from ${endpoint}`);
    }

    return data;
  } finally {
    clearTimeout(timer);
  }
}

// Ask every server at once and resolve with the first valid response.
function raceEndpoints(query: string): Promise<OverpassResponse> {
  return new Promise((resolve, reject) => {
    const controllers = OVERPASS_ENDPOINTS.map(() => new AbortController());
    let finished = false;
    let failures = 0;
    let firstError: unknown = null;

    OVERPASS_ENDPOINTS.forEach((endpoint, i) => {
      postQuery(endpoint, query, controllers[i])
        .then((data) => {
          if (finished) return;
          finished = true;
          controllers.forEach((c, j) => j !== i && c.abort());
          resolve(data);
        })
        .catch((err) => {
          if (finished) return; // aborted because another server already won
          console.warn('Overpass request failed:', err?.message ?? err);
          firstError = firstError ?? err;
          failures += 1;
          if (failures === OVERPASS_ENDPOINTS.length) {
            finished = true;
            reject(firstError);
          }
        });
    });
  });
}

export async function fetchNearbyHospitals(
  lat: number,
  lng: number,
  radiusMeters = 10000
): Promise<Hospital[]> {
  const query = `[out:json][timeout:20];nwr["amenity"="hospital"](around:${radiusMeters},${lat},${lng});out center tags;`;

  let data: OverpassResponse | null = null;
  let lastError: unknown = null;

  for (let attempt = 0; attempt < 2 && !data; attempt++) {
    try {
      data = await raceEndpoints(query);
    } catch (err) {
      lastError = err;
      if (attempt === 0) await sleep(1500);
    }
  }

  if (!data) {
    throw lastError instanceof Error ? lastError : new Error('All Overpass servers failed');
  }

  return data.elements
    .map((element): Hospital | null => {
      const hospitalLat = element.lat ?? element.center?.lat;
      const hospitalLng = element.lon ?? element.center?.lon;

      if (typeof hospitalLat !== 'number' || typeof hospitalLng !== 'number') {
        return null;
      }

      return {
        id: `${element.type}/${element.id}`,
        name: element.tags?.name ?? 'Unnamed hospital',
        lat: hospitalLat,
        lng: hospitalLng,
        address: [
          element.tags?.['addr:street'],
          element.tags?.['addr:suburb'],
          element.tags?.['addr:city'],
        ]
          .filter(Boolean)
          .join(', '),
      };
    })
    .filter((hospital): hospital is Hospital => hospital !== null);
}