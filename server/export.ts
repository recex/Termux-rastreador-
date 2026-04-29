import { getDeviceLocations } from "./db";

/**
 * Export location history to CSV format
 */
export async function exportLocationsToCsv(
  deviceId: number,
  limit: number = 10000
): Promise<string> {
  const locations = await getDeviceLocations(deviceId, limit, 0);

  if (!locations || locations.length === 0) {
    return "latitude,longitude,accuracy,altitude,speed,bearing,timestamp\n";
  }

  // CSV header
  let csv = "latitude,longitude,accuracy,altitude,speed,bearing,timestamp\n";

  // CSV rows
  for (const loc of locations) {
    const row = [
      loc.latitude,
      loc.longitude,
      loc.accuracy || "",
      loc.altitude || "",
      loc.speed || "",
      loc.bearing || "",
      new Date(loc.timestamp).toISOString(),
    ];
    csv += row.map((v) => `"${v}"`).join(",") + "\n";
  }

  return csv;
}

/**
 * Export location history to JSON format
 */
export async function exportLocationsToJson(
  deviceId: number,
  limit: number = 10000
): Promise<string> {
  const locations = await getDeviceLocations(deviceId, limit, 0);

  const data = {
    deviceId,
    exportedAt: new Date().toISOString(),
    locationCount: locations?.length || 0,
    locations: locations?.map((loc) => ({
      latitude: parseFloat(loc.latitude),
      longitude: parseFloat(loc.longitude),
      accuracy: loc.accuracy ? parseFloat(loc.accuracy) : null,
      altitude: loc.altitude ? parseFloat(loc.altitude) : null,
      speed: loc.speed ? parseFloat(loc.speed) : null,
      bearing: loc.bearing ? parseFloat(loc.bearing) : null,
      timestamp: new Date(loc.timestamp).toISOString(),
    })) || [],
  };

  return JSON.stringify(data, null, 2);
}

/**
 * Export location history to GeoJSON format (for mapping applications)
 */
export async function exportLocationsToGeoJson(
  deviceId: number,
  limit: number = 10000
): Promise<string> {
  const locations = await getDeviceLocations(deviceId, limit, 0);

  const features = locations?.map((loc) => ({
    type: "Feature",
    geometry: {
      type: "Point",
      coordinates: [parseFloat(loc.longitude), parseFloat(loc.latitude)],
    },
    properties: {
      accuracy: loc.accuracy ? parseFloat(loc.accuracy) : null,
      altitude: loc.altitude ? parseFloat(loc.altitude) : null,
      speed: loc.speed ? parseFloat(loc.speed) : null,
      bearing: loc.bearing ? parseFloat(loc.bearing) : null,
      timestamp: new Date(loc.timestamp).toISOString(),
    },
  })) || [];

  const geojson = {
    type: "FeatureCollection",
    features,
  };

  return JSON.stringify(geojson, null, 2);
}
