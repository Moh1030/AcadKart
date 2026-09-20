// lib/geo.ts
//
// Location utilities for CampusKart:
//   - haversineKm / formatDistance — distance math (unchanged, still needed
//     wherever listings show "2.3 km away" etc.)
//   - getStructuredAddress — reverse geocoding that returns address parts
//     (area, city, state) separately, so form fields can be auto-filled
//     individually, Flipkart/Zomato-style, and the user can still edit
//     each part manually.
//
// Replaces the old CAMPUS_LOCATION (hardcoded IIT Delhi) and getPlaceName
// (single combined label, with a hardcoded IITD/Kolkata guess on failure)
// — neither belongs in a multi-college app.

function isValidLatLng(p) {
  return (
    !!p &&
    typeof p.lat === 'number' &&
    typeof p.lng === 'number' &&
    Number.isFinite(p.lat) &&
    Number.isFinite(p.lng) &&
    p.lat >= -90 &&
    p.lat <= 90 &&
    p.lng >= -180 &&
    p.lng <= 180
  );
}

const EARTH_RADIUS_KM = 6371;

function toRad(deg) {
  return (deg * Math.PI) / 180;
}

/** Haversine distance between two lat/lng points, in km. Returns 0 for invalid input. */
export function haversineKm(a, b) {
  if (!isValidLatLng(a) || !isValidLatLng(b)) return 0;

  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);

  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;

  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(Math.min(1, h)));
}

export function formatDistance(km) {
  if (!Number.isFinite(km) || km < 0) return 'distance unknown';
  if (km < 1) return `${Math.round(km * 1000)} m away`;
  if (km < 10) return `${km.toFixed(1)} km away`;
  return `${Math.round(km)} km away`;
}

// ---------------------------------------------------------------------------
// Reverse geocoding — structured address for auto-fill

const GEOCODE_TIMEOUT_MS = 5000;
const CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24h
const CACHE_PRECISION = 4;

const addressCache = new Map();

function cacheKey(lat, lng) {
  return `${lat.toFixed(CACHE_PRECISION)},${lng.toFixed(CACHE_PRECISION)}`;
}

/**
 * Reverse-geocodes coordinates into { area, city, state }, ready to drop
 * straight into editable form fields. Never throws — returns a best-effort
 * fallback (empty strings, so the user can type them in manually) on failure.
 */
export async function getStructuredAddress(
  lat,
  lng
) {
  const fallback = { area: '', city: '', state: '', lat, lng };

  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return fallback;

  const key = cacheKey(lat, lng);
  const cached = addressCache.get(key);
  if (cached && cached.expiresAt > Date.now()) return cached.value;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), GEOCODE_TIMEOUT_MS);

  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&zoom=16&addressdetails=1`,
      {
        headers: {
          'Accept-Language': 'en',
          'User-Agent': 'CampusKart/1.0 (your-email@example.com)',
        },
        signal: controller.signal,
      }
    );

    if (!res.ok) throw new Error(`Geocoding failed with status ${res.status}`);

    const data = await res.json();
    const addr = data.address;
    if (!addr) return fallback;

    const area =
      addr.suburb || addr.neighbourhood || addr.road || addr.amenity || addr.building || '';
    const city = addr.city || addr.town || addr.village || addr.county || '';
    const state = addr.state || '';

    const result = { area, city, state, lat, lng };
    addressCache.set(key, { value: result, expiresAt: Date.now() + CACHE_TTL_MS });
    return result;
  } catch (e) {
    if (e.name === 'AbortError') {
      console.warn('[getStructuredAddress] Geocoding request timed out');
    } else {
      console.error('[getStructuredAddress] Reverse geocoding error:', e);
    }
    return fallback;
  } finally {
    clearTimeout(timeout);
  }
}
