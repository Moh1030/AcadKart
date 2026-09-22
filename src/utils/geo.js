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
// Reverse geocoding & multi-stage location detection for high reliability

const GEOCODE_TIMEOUT_MS = 5000;
const CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24h
const CACHE_PRECISION = 4;

const addressCache = new Map();

function cacheKey(lat, lng) {
  return `${lat.toFixed(CACHE_PRECISION)},${lng.toFixed(CACHE_PRECISION)}`;
}

/**
 * Reverse-geocodes coordinates into { area, city, state, lat, lng }.
 * Uses BigDataCloud client API first (CORS-friendly, no illegal headers),
 * with fallback to Nominatim.
 */
export async function getStructuredAddress(lat, lng) {
  const fallback = { area: '', city: '', state: '', lat, lng };

  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return fallback;

  const key = cacheKey(lat, lng);
  const cached = addressCache.get(key);
  if (cached && cached.expiresAt > Date.now()) return cached.value;

  // 1. Try BigDataCloud reverse-geocode-client API (CORS friendly, client optimized)
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), GEOCODE_TIMEOUT_MS);
    const res = await fetch(
      `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lng}&localityLanguage=en`,
      { signal: controller.signal }
    );
    clearTimeout(timeout);

    if (res.ok) {
      const data = await res.json();
      const area = data.locality || data.localityInfo?.informative?.find(i => i.order === 11)?.name || '';
      const city = data.city || data.principalSubdivision || '';
      const state = data.principalSubdivision || data.countryName || '';

      if (area || city || state) {
        const result = { area, city, state, lat, lng };
        addressCache.set(key, { value: result, expiresAt: Date.now() + CACHE_TTL_MS });
        return result;
      }
    }
  } catch (e) {
    // Failover silently to Nominatim
  }

  // 2. Fallback to OpenStreetMap Nominatim (without forbidden User-Agent header)
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), GEOCODE_TIMEOUT_MS);
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&zoom=16&addressdetails=1`,
      {
        headers: { 'Accept-Language': 'en' },
        signal: controller.signal,
      }
    );
    clearTimeout(timeout);

    if (res.ok) {
      const data = await res.json();
      const addr = data.address;
      if (addr) {
        const area = addr.suburb || addr.neighbourhood || addr.road || addr.amenity || addr.building || '';
        const city = addr.city || addr.town || addr.village || addr.county || '';
        const state = addr.state || '';
        const result = { area, city, state, lat, lng };
        addressCache.set(key, { value: result, expiresAt: Date.now() + CACHE_TTL_MS });
        return result;
      }
    }
  } catch (e) {
    // ignore
  }

  return fallback;
}

/**
 * CORS-safe IP-based location fallback when browser GPS/geolocation fails or permissions are denied.
 */
export async function getIpLocation() {
  // 1. Primary: BigDataCloud client API (no params = IP lookup, fully CORS-enabled)
  try {
    const res = await fetch('https://api.bigdatacloud.net/data/reverse-geocode-client');
    if (res.ok) {
      const data = await res.json();
      if (typeof data.latitude === 'number' && typeof data.longitude === 'number') {
        const area = data.locality || data.city || '';
        const city = data.city || data.principalSubdivision || '';
        const state = data.principalSubdivision || data.countryName || '';
        return {
          lat: data.latitude,
          lng: data.longitude,
          area,
          city,
          state,
        };
      }
    }
  } catch (e) {
    // failover to secondary IP API
  }

  // 2. Secondary: GeoJS IP lookup (fully CORS-enabled)
  try {
    const res = await fetch('https://get.geojs.io/v1/ip/geo.json');
    if (res.ok) {
      const data = await res.json();
      const lat = parseFloat(data.latitude);
      const lng = parseFloat(data.longitude);
      if (Number.isFinite(lat) && Number.isFinite(lng)) {
        return {
          lat,
          lng,
          area: data.city || '',
          city: data.city || '',
          state: data.country || '',
        };
      }
    }
  } catch (e) {
    // ignore
  }

  return null;
}

/**
 * Universal, multi-step location detector:
 * 1. Checks if geolocation permission is explicitly denied (prevents console spam)
 * 2. Tries browser geolocation (low accuracy first for speed/laptops)
 * 3. Tries browser geolocation (high accuracy retry)
 * 4. Falls back seamlessly to CORS-safe IP-based location lookup
 * Always resolves coordinates & reverse-geocoded address.
 */
export async function detectUserLocation() {
  const getBrowserPos = (highAccuracy, timeoutMs) =>
    new Promise((resolve, reject) => {
      if (!('geolocation' in navigator)) {
        return reject(new Error('Geolocation not supported'));
      }
      navigator.geolocation.getCurrentPosition(
        (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        (err) => reject(err),
        { enableHighAccuracy: highAccuracy, timeout: timeoutMs, maximumAge: 60000 }
      );
    });

  let coords = null;
  let isIpFallback = false;

  // Check if browser permission is already denied
  let isDenied = false;
  if (typeof navigator !== 'undefined' && navigator.permissions && navigator.permissions.query) {
    try {
      const perm = await navigator.permissions.query({ name: 'geolocation' });
      if (perm.state === 'denied') {
        isDenied = true;
      }
    } catch (e) {
      // ignore
    }
  }

  if (!isDenied) {
    // Step 1: Fast low-accuracy browser location (works on desktops & Wi-Fi)
    try {
      coords = await getBrowserPos(false, 4000);
    } catch (err1) {
      // Step 2: High accuracy retry
      try {
        coords = await getBrowserPos(true, 4000);
      } catch (err2) {
        // failed browser location
      }
    }
  }

  // Step 3: IP location fallback
  if (!coords) {
    const ipLoc = await getIpLocation();
    if (ipLoc) {
      coords = { lat: ipLoc.lat, lng: ipLoc.lng };
      isIpFallback = true;
    }
  }

  if (!coords) {
    throw new Error('Unable to detect location. Please enter your location manually.');
  }

  const addr = await getStructuredAddress(coords.lat, coords.lng);
  return {
    ...addr,
    lat: coords.lat,
    lng: coords.lng,
    isIpFallback,
  };
}
