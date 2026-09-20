// Static college data loader — replaces the old third-party colleges-api.onrender.com
// + Firestore `colleges` cache collection. Data loads once from /data/*.json (static,
// browser-cached), then all search/filter is instant and client-side.

let collegesCache = null;
let stateCityCache = null;
let loadPromise = null;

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
            collegesCache = await collegesRes.json();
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
 * Search college names within a state + city, case-insensitive substring match.
 * Runs fully client-side against the in-memory array — no network call.
 */
export async function searchColleges(
    state,
    city,
    term,
    limit = 50
) {
    if (!state || !city || !term.trim()) return [];
    await loadData();

    const t = term.trim().toLowerCase();
    const matches = [];

    for (const c of collegesCache) {
        if (c.state === state && c.city === city && c.name.toLowerCase().includes(t)) {
            matches.push(c.name);
            if (matches.length >= limit) break;
        }
    }

    return matches;
}

/** Preload data ahead of time (e.g. call on app mount / signup page mount). */
export function preloadCollegeData() {
    return loadData();
}
