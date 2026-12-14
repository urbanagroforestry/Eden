import * as turf from "@turf/turf";

export function areaFromBoundary(points: [number, number][]): number {
  if (points.length < 3) return 0;
  const poly = turf.polygon([[...points, points[0]]]);
  return turf.area(poly);
}

export function isValidBoundary(points: [number, number][]): { valid: boolean; reason?: string } {
  if (points.length < 3) return { valid: false, reason: "Polygon needs at least 3 points" };
  if (points.some(([lon, lat]) => !Number.isFinite(lon) || !Number.isFinite(lat) || Math.abs(lon) > 180 || Math.abs(lat) > 90)) return { valid: false, reason: "Invalid geographic coordinates" };
  try {
    const poly = turf.polygon([[...points, points[0]]]);
    if (turf.area(poly) <= 0) return { valid: false, reason: "Boundary has no area" };
    const kinks = turf.kinks(poly);
    if (kinks.features.length > 0) return { valid: false, reason: "Boundary self-intersects" };
    return { valid: true };
  } catch {
    return { valid: false, reason: "Invalid polygon geometry" };
  }
}

/** Representative site coordinate derived from the actual boundary, not a stale map pin. */
export function sitePointFromBoundary(points: [number, number][]): [number, number] {
  if (!isValidBoundary(points).valid) throw new Error("Valid site boundary required");
  const polygon = turf.polygon([[...points, points[0]]]);
  const point = turf.pointOnFeature(polygon).geometry.coordinates;
  return [point[0], point[1]];
}
