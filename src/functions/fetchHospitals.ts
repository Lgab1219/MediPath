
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

// Tag for hospital address
type OsmTags = Record<string, string | undefined>;

export type Hospital = { id: string; name: string; lat: number; lng: number; address: string; };

// Combine separate tags into one full address of the hospital
function buildAddress(tags: OsmTags = {}): string {
  // Some mappers fill in one full-address tag, so use it if it exists
  if (tags["addr:full"]) return tags["addr:full"];

  const street = [tags["addr:housenumber"], tags["addr:street"]]
    .filter(Boolean)
    .join(" ");

  return [
    street,
    tags["addr:suburb"] ?? tags["addr:barangay"],
    tags["addr:city"] ?? tags["addr:municipality"],
    tags["addr:province"],
  ]
    .filter(Boolean)
    .join(", ");
}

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
      address: buildAddress(el.tags),
      // Nodes have lat/lon; ways and relations give a center point
      lat: el.lat ?? el.center?.lat,
      lng: el.lon ?? el.center?.lon,
    }))
    .filter((h: Hospital) => h.lat != null && h.lng != null) as Hospital[];
}