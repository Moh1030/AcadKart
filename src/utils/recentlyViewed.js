const MAX_RECENT = 12;

function keyForUser(userId) {
  return userId ? `recently_viewed_${userId}` : 'recently_viewed_guest';
}

export function getRecentlyViewed(userId) {
  try {
    const raw = localStorage.getItem(keyForUser(userId));
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function recordRecentlyViewed(userId, listingId) {
  if (!listingId) return;
  try {
    const current = getRecentlyViewed(userId);
    const next = [listingId, ...current.filter((id) => id !== listingId)].slice(0, MAX_RECENT);
    localStorage.setItem(keyForUser(userId), JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
}
