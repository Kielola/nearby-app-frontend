/**
 * Coordinate hygiene for the map.
 *
 * google.maps refuses a centre or a marker position that is not two finite
 * numbers. When it gets one it throws
 *
 *   InvalidValueError: setCenter: not a LatLng or LatLngLiteral with finite
 *   coordinates
 *
 * from inside its own constructor, which takes the entire Radar screen down on
 * first paint. The values that reach the map come from places we do not
 * control at read time — `localStorage` entries written by an older build,
 * API payloads that send latitude/longitude as strings, a preset saved before
 * its coordinates were resolved — so every boundary checks with these helpers
 * instead of trusting the shape.
 */

export interface LatLng {
  lat: number;
  lng: number;
}

/** Number() that refuses blanks, null and booleans rather than turning them into 0. */
function strictNumber(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string' && value.trim() !== '') return Number(value);
  return NaN;
}

/**
 * Turn anything into a usable LatLng, or `null`.
 *
 * Accepts `{ lat, lng }` and `{ latitude, longitude }`, and numeric strings.
 * Rejects NaN, Infinity, blanks and out-of-range values — a map centred on
 * (0, 0) in the Gulf of Guinea is a bug we would rather not paint.
 */
export function toLatLng(value: unknown): LatLng | null {
  if (!value || typeof value !== 'object') return null;
  const source = value as Record<string, unknown>;

  const rawLat = source.lat ?? source.latitude;
  const rawLng = source.lng ?? source.longitude;

  const lat = strictNumber(rawLat);
  const lng = strictNumber(rawLng);

  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  if (lat < -90 || lat > 90) return null;
  if (lng < -180 || lng > 180) return null;

  return { lat, lng };
}

/** True when the value can safely be handed to google.maps. */
export function isValidLatLng(value: unknown): boolean {
  return toLatLng(value) !== null;
}
