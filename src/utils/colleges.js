import { shortenCollegeLabel } from './landmark.js';

// Static college data loader — data loads once from /data/*.json (browser-cached),
// then all search/ranking runs instantaneously and client-side.

let collegesCache = null;
let stateCityCache = null;
let loadPromise = null;

const ACRONYM_STOP_WORDS = new Set(['of', 'and', 'the', 'for', '&']);

/**
 * Strip trailing standalone numeric dataset codes (e.g. "Army Institute of Management 136")
 * and collapse whitespace.
 */
export function cleanCollegeName(raw) {
  if (!raw) return '';
  return String(raw)
    .replace(/\s+\d{1,6}$/, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Build acronym from capitalized significant words (ignoring of, and, the, for, &).
 */
export function buildCollegeAcronym(name) {
  if (!name) return '';
  return cleanCollegeName(name)
    .split(/\s+/)
    .filter((w) => {
      const clean = w.toLowerCase().replace(/[^a-z&]/g, '');
      return clean && !ACRONYM_STOP_WORDS.has(clean) && /^[A-Z]/.test(w);
    })
    .map((w) => w[0])
    .join('')
    .toUpperCase();
}

function loadData() {
  if (collegesCache && stateCityCache) return Promise.resolve();
  if (!loadPromise) {
    loadPromise = (async () => {
      const [collegesRes, indexRes] = await Promise.all([
        fetch('/data/colleges.json'),
        fetch('/data/state-city-index.json'),
      ]);
      if (!collegesRes.ok || !indexRes.ok) {
        loadPromise = null; // allow retry on next call
        throw new Error('Failed to load college data');
      }
      const raw = await collegesRes.json();
      collegesCache = Array.isArray(raw)
        ? raw.map((c) => {
            const name = cleanCollegeName(c.name);
            return {
              ...c,
              rawName: c.name,
              name,
              lower: name.toLowerCase(),
              acronym: buildCollegeAcronym(name),
            };
          })
        : [];
      stateCityCache = await indexRes.json();
    })();
  }
  return loadPromise;
}

/** List of all states, sorted alphabetically. */
export async function getStates() {
  await loadData();
  return Object.keys(stateCityCache).sort((a, b) => a.localeCompare(b));
}

/** List of cities for a given state, sorted alphabetically. */
export async function getCities(state) {
  await loadData();
  return stateCityCache[state] || [];
}

/**
 * Ranked, de-duplicated college search within state + city.
 * Rank order:
 *  1) Exact acronym match (e.g., "IEM", "MNIT")
 *  2) Name starts with term
 *  3) Any word starts with term
 *  4) Substring match
 * Returns up to `limit` cleaned display names (default 8).
 */
export async function searchColleges(state, city, term, limit = 8) {
  const trimmed = (term || '').trim();
  if (!state || !city || !trimmed) return [];
  await loadData();

  const lowerTerm = trimmed.toLowerCase();
  const upperTerm = trimmed.toUpperCase();
  const seen = new Set();
  const buckets = [[], [], [], []];

  for (const c of collegesCache) {
    if (c.state !== state || c.city !== city) continue;
    if (!c.name || seen.has(c.lower)) continue;

    let rank = -1;
    if (c.acronym && c.acronym === upperTerm) {
      rank = 0;
    } else if (c.lower.startsWith(lowerTerm)) {
      rank = 1;
    } else {
      const words = c.lower.split(/\s+/);
      if (words.some((w) => w.startsWith(lowerTerm))) {
        rank = 2;
      } else if (c.lower.includes(lowerTerm)) {
        rank = 3;
      }
    }

    if (rank !== -1) {
      seen.add(c.lower);
      buckets[rank].push(c.name);
    }
  }

  return buckets.flat().slice(0, limit);
}

/**
 * Build canonical area slug from state and city (e.g. "Bihar", "Patna" -> "bihar__patna").
 * Returns '' if either state or city is missing/empty.
 */
export function buildAreaKey(state, city) {
  const slug = (val) =>
    String(val || '')
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  const s = slug(state);
  const c = slug(city);
  if (!s || !c) return '';
  return `${s}__${c}`;
}

/**
 * Compute distinct colleges (sorted by listing count desc) within an areaKey.
 * Uses only active listings (!status || status === 'active').
 */
export function getNearbyCollegesList(listings, areaKey, limit = 8) {
  if (!areaKey || !Array.isArray(listings)) return [];
  const counts = new Map();
  for (const l of listings) {
    if (!l || (l.status && l.status !== 'active')) continue;
    if (l.areaKey !== areaKey) continue;
    const raw = typeof l.sellerCollege === 'string' ? l.sellerCollege.trim() : '';
    if (!raw) continue;
    const entry = counts.get(raw);
    if (entry) {
      entry.count += 1;
    } else {
      counts.set(raw, {
        rawName: raw,
        label: shortenCollegeLabel(raw, l.sellerCollegeCity || ''),
        count: 1,
      });
    }
  }
  return Array.from(counts.values())
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label))
    .slice(0, limit);
}

/**
 * Build dynamic hero subline copy strictly from real listing data.
 * Cases:
 *  - signed out / no area / loading -> generic nearby line
 *  - area known, 3+ colleges -> "...at C1, C2 and N more college(s) near you."
 *  - area known, 2 colleges  -> "...at C1 and C2."
 *  - area known, 1 college   -> "...at C1."
 *  - area known, 0 colleges  -> "...Be the first at your college, list something today."
 */
export function getNearbyCollegesSummary(listings, areaKey, options = {}) {
  const { loading = false } = options;
  if (!areaKey || loading) {
    return {
      prefix: 'Whatever your college life needs, buy or rent it from a verified student at a college near you.',
      colleges: [],
      suffix: '',
      count: 0,
      text: 'Whatever your college life needs, buy or rent it from a verified student at a college near you.',
    };
  }

  const allColleges = getNearbyCollegesList(listings, areaKey, Infinity);
  const count = allColleges.length;

  if (count === 0) {
    const text =
      'Whatever your college life needs, buy or rent it from verified students. Be the first at your college, list something today.';
    return { prefix: text, colleges: [], suffix: '', count: 0, text };
  }

  const prefix = 'Whatever your college life needs, buy or rent it from verified students at ';
  if (count === 1) {
    const c1 = allColleges[0].label;
    return {
      prefix,
      colleges: [c1],
      suffix: '.',
      count: 1,
      text: `${prefix}${c1}.`,
    };
  }

  if (count === 2) {
    const c1 = allColleges[0].label;
    const c2 = allColleges[1].label;
    return {
      prefix,
      colleges: [c1, c2],
      suffix: '.',
      count: 2,
      text: `${prefix}${c1} and ${c2}.`,
    };
  }

  const c1 = allColleges[0].label;
  const c2 = allColleges[1].label;
  const rest = count - 2;
  const noun = rest === 1 ? 'college' : 'colleges';
  const suffix = ` and ${rest} more ${noun} near you.`;
  return {
    prefix,
    colleges: [c1, c2],
    suffix,
    count,
    text: `${prefix}${c1}, ${c2}${suffix}`,
  };
}

/** Preload data ahead of time (e.g. call on app mount / signup page mount). */
export function preloadCollegeData() {
  return loadData();
}
