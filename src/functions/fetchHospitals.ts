
type OverpassElement = {
  type: "node" | "way" | "relation";
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: { name?: string; [key: string]: string | undefined };
};

type OverpassResponse = {
  elements: OverpassElement[];
};

export type Hospital = { id: string; name: string; lat: number; lng: number };

export async function fetchNearbyHospitals(
  lat: number,
  lng: number,
  radiusMeters = 5000
): Promise<Hospital[]> {
    // Send query to Overpass API to fetch hospital coordinates near user.
  const query = `
    [out:json][timeout:25];
    (
      node["amenity"="hospital"](around:${radiusMeters},${lat},${lng});
      way["amenity"="hospital"](around:${radiusMeters},${lat},${lng});
      relation["amenity"="hospital"](around:${radiusMeters},${lat},${lng});
    );
    out center;
  `;

  const response = await fetch("https://overpass-api.de/api/interpreter", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: `data=${encodeURIComponent(query)}`,
  });
  
  if (!response.ok) {
  const text = await response.text();
  console.warn("Overpass", response.status, text.slice(0, 300));
  throw new Error(`Overpass error ${response.status}`);
}

  const data = await response.json() as OverpassResponse;

  return data.elements
    .map((el: any) => ({
      id: `${el.type}/${el.id}`,
      name: el.tags?.name ?? "Unnamed hospital",
      // Nodes have lat/lon; ways and relations give a center point
      lat: el.lat ?? el.center?.lat,
      lng: el.lon ?? el.center?.lon,
    }))
    .filter((h: Hospital) => h.lat != null && h.lng != null) as Hospital[];
}