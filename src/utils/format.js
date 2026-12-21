export function toMs(ts) {
  if (!ts) return Date.now();
  if (typeof ts === 'number') return ts;
  if (typeof ts.toDate === 'function') return ts.toDate().getTime();
  if (typeof ts.seconds === 'number') return ts.seconds * 1000;
  if (typeof ts === 'string') {
    const parsed = Date.parse(ts);
    return isNaN(parsed) ? Date.now() : parsed;
  }
  if (ts instanceof Date) return ts.getTime();
  return Date.now();
}

export function formatPrice(amount) {
  return '₹' + (Number(amount) || 0).toLocaleString('en-IN');
}

export function formatListingPrice(listing) {
  if (!listing) return formatPrice(0);
  const base = formatPrice(listing.price);
  if (listing.listingType === 'rent' && listing.rentPeriod) {
    return `${base} / ${listing.rentPeriod}`;
  }
  return base;
}

export function formatTimeAgo(ts) {
  const ms = toMs(ts);
  const diff = Math.max(0, Date.now() - ms);
  const min = Math.floor(diff / 60000);
  const hr = Math.floor(diff / 3600000);
  const day = Math.floor(diff / 86400000);

  if (min < 1) return 'just now';
  if (min < 60) return `${min}m`;
  if (hr < 24) return `${hr}h`;
  if (day <= 30) return `${day}d`;
  return new Date(ms).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

export function isRecentlyListed(ts) {
  const diff = Date.now() - toMs(ts);
  return diff >= 0 && diff < 48 * 3600000;
}

export function formatTime(ts) {
  return new Date(toMs(ts)).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' });
}

export function formatDate(ts) {
  return new Date(toMs(ts)).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function formatMonthYear(ts) {
  return new Date(toMs(ts)).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
}
