// Location data © OpenStreetMap contributors (Nominatim & Overpass API)

export const AK_LOCATION_KEY = 'ak_location';
const GEOCODE_CACHE_KEY = 'ak_geocode_cache_v1';
const CACHE_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const MIN_REQUEST_INTERVAL_MS = 1050; // max 1 request per second

let lastNetworkAt = 0;

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function throttle() {
  const wait = MIN_REQUEST_INTERVAL_MS - (Date.now() - lastNetworkAt);
  if (wait > 0) await sleep(wait);
  lastNetworkAt = Date.now();
}

function readCache() {
  try {
    const raw = localStorage.getItem(GEOCODE_CACHE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function writeCache(key, value) {
  try {
    const cache = readCache();
    cache[key] = { value, expiresAt: Date.now() + CACHE_TTL_MS };
    localStorage.setItem(GEOCODE_CACHE_KEY, JSON.stringify(cache));
  } catch {
    // ignore quota errors
  }
}

function getCached(key) {
  const entry = readCache()[key];
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) return null;
  return entry.value;
}

export function loadAkLocation() {
  try {
    const raw = localStorage.getItem(AK_LOCATION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || !parsed.label) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveAkLocation(loc) {
  try {
    const payload = { ...loc, updatedAt: Date.now() };
    localStorage.setItem(AK_LOCATION_KEY, JSON.stringify(payload));
    window.dispatchEvent(new CustomEvent('ak-location-change', { detail: payload }));
    return payload;
  } catch {
    return loc;
  }
}

export function clearAkLocation() {
  try {
    localStorage.removeItem(AK_LOCATION_KEY);
  } catch {
    // ignore
  }
  window.dispatchEvent(new CustomEvent('ak-location-change', { detail: null }));
}

export function dedupeJoin(...items) {
  const seen = new Set();
  const parts = [];
  for (const raw of items) {
    const s = raw ? String(raw).trim() : '';
    if (!s) continue;
    const key = s.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    parts.push(s);
  }
  return parts.join(', ');
}

const STOP_WORDS = new Set(['of', 'and', 'the', 'for', '&', 'in', 'at', 'to', 'a', 'an']);
const KNOWN_ACRONYMS = new Set(['IIT', 'NIT', 'MNIT', 'IEM', 'BITS', 'IIIT', 'AIIMS', 'IIM', 'ISI', 'JNU', 'DU', 'JU', 'VIT', 'SRM', 'MIT', 'DTU', 'NSUT', 'BMS', 'RVCE']);

/**
 * Shorten long college names (> ~18 chars) to acronyms built from capitalized significant words.
 * Never strips words silently into fragments like "Engineering & Management".
 * Appends city only if acronym is < 6 chars and city isn't already in the name.
 */
export function shortenCollegeLabel(name, city = '') {
  if (!name) return '';
  const cleaned = String(name).trim().replace(/\s+/g, ' ');
  const cityClean = city ? String(city).trim() : '';

  // Keep existing parenthetical acronym e.g. "Malaviya National Institute of Technology (MNIT)"
  const paren = cleaned.match(/\(([A-Z]{2,8})\)/);
  if (paren && paren[1]) {
    const ac = paren[1];
    if (ac.length < 6 && cityClean && !cleaned.toLowerCase().includes(cityClean.toLowerCase())) {
      return `${ac} ${cityClean}`;
    }
    return ac;
  }

  // Extract trailing comma-separated city if present inside name
  const [basePart, ...restParts] = cleaned.split(',');
  const base = basePart.trim();
  const cityHint = cityClean || restParts.join(' ').trim();

  // Short names or already-short acronyms stay as-is
  if (base.length <= 18) return cleaned;

  const words = base.split(/\s+/).filter(Boolean);
  const existingAcronym = words.find((w) => KNOWN_ACRONYMS.has(w.replace(/[^A-Z]/g, '')));
  if (existingAcronym) {
    const ac = existingAcronym.replace(/[^A-Z]/g, '');
    if (ac.length < 6 && cityHint && !ac.toLowerCase().includes(cityHint.toLowerCase())) {
      return `${ac} ${cityHint}`;
    }
    return ac;
  }

  // Build acronym from capitalized significant words (ignore of, and, the, for, &)
  const sigInitials = words
    .filter((w) => {
      const lower = w.toLowerCase().replace(/[^a-z&]/g, '');
      return lower && !STOP_WORDS.has(lower) && /^[A-Z]/.test(w);
    })
    .map((w) => w[0])
    .join('');

  if (sigInitials.length >= 2) {
    if (sigInitials.length < 6 && cityHint && !cleaned.toLowerCase().includes(cityHint.toLowerCase())) {
      return `${sigInitials} ${cityHint}`;
    }
    return sigInitials;
  }

  return cleaned;
}

/**
 * Forward-geocode a college name + city ONCE via Nominatim (cached 7 days, 1 req/s).
 */
export async function forwardGeocodeCollege(collegeName, city) {
  const q = dedupeJoin(collegeName, city);
  if (!q) return null;
  const cacheKey = `fwd:${q.toLowerCase()}`;
  const cached = getCached(cacheKey);
  if (cached !== null) return cached;

  try {
    await throttle();
    const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${encodeURIComponent(q)}&limit=1`;
    const res = await fetch(url, { headers: { Accept: 'application/json' } });
    if (!res.ok) return null;
    const data = await res.json();
    const hit = Array.isArray(data) ? data[0] : null;
    const result =
      hit && Number.isFinite(Number(hit.lat)) && Number.isFinite(Number(hit.lon))
        ? { lat: Number(hit.lat), lng: Number(hit.lon) }
        : null;
    writeCache(cacheKey, result);
    return result;
  } catch {
    return null;
  }
}

async function queryNearbyCampusOverpass(lat, lng) {
  const query = `[out:json][timeout:6];(node["amenity"~"^(university|college)$"](around:800,${lat},${lng});way["amenity"~"^(university|college)$"](around:800,${lat},${lng});relation["amenity"~"^(university|college)$"](around:800,${lat},${lng}););out tags center 5;`;
  try {
    await throttle();
    const res = await fetch('https://overpass-api.de/api/interpreter', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: `data=${encodeURIComponent(query)}`,
    });
    if (!res.ok) return null;
    const data = await res.json();
    const el = (data?.elements || []).find((e) => e?.tags?.name);
    return el ? el.tags.name : null;
  } catch {
    return null;
  }
}

/**
 * Reverse-geocode lat/lng to a campus/landmark name (cached 7 days by 3-decimal coords).
 */
export async function reverseGeocodeLandmark(lat, lng) {
  const key = `rev:${Number(lat).toFixed(3)},${Number(lng).toFixed(3)}`;
  const cached = getCached(key);
  if (cached !== null) return cached;

  try {
    await throttle();
    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=18&addressdetails=1&namedetails=1&lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lng)}`;
    const res = await fetch(url, { headers: { Accept: 'application/json' } });
    if (!res.ok) return null;
    const data = await res.json();
    const addr = data?.address || {};
    const cls = String(data?.class || data?.category || '').toLowerCase();
    const type = String(data?.type || '').toLowerCase();
    const namedTitle = data?.namedetails?.name || '';

    const majorClass = ['university', 'college', 'school', 'hospital', 'building'].includes(type) ||
      ['amenity', 'building', 'education'].includes(cls);

    let label = '';
    if (namedTitle && majorClass) {
      label = namedTitle;
    } else if (addr.university) {
      label = addr.university;
    } else if (addr.college) {
      label = addr.college;
    } else if (addr.school) {
      label = addr.school;
    } else if (addr.amenity) {
      label = addr.amenity;
    } else if (addr.building) {
      label = addr.building;
    } else {
      // Only suburb/neighbourhood/road level — try ONE Overpass query for a campus within 800m
      const campusName = await queryNearbyCampusOverpass(lat, lng);
      if (campusName) {
        label = campusName;
      } else {
        const localArea = addr.suburb || addr.neighbourhood || addr.road || addr.town || addr.village || '';
        const city = addr.city || addr.state_district || addr.county || addr.state || '';
        label = dedupeJoin(localArea, city);
      }
    }

    if (!label) return null;
    const result = { label, lat: Number(lat), lng: Number(lng), source: 'gps' };
    writeCache(key, result);
    return result;
  } catch {
    return null;
  }
}
