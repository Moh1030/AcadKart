import { useState, useEffect } from 'react';
import { MapPin } from 'lucide-react';
import { useGeolocation } from '@/hooks/useGeolocation';
import { getStructuredAddress, detectUserLocation } from '@/utils/geo';
import { useToast } from '@/hooks/useToast';

function labelFromAddress(area, city, state) {
  const seen = new Set();
  const parts = [area, city || state]
    .map((p) => (p ? String(p).trim() : ''))
    .filter((p) => {
      if (!p) return false;
      const key = p.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  return parts.length > 0 ? parts.join(', ') : 'Location unavailable';
}

export default function LocationBadge({ className = '' }) {
  const { showToast } = useToast();
  const { location: geoLoc, isRealLocation } = useGeolocation();
  const [headerLoc, setHeaderLoc] = useState(null);
  const [resolvingLoc, setResolvingLoc] = useState(false);

  useEffect(() => {
    if (isRealLocation && geoLoc && !headerLoc && !resolvingLoc) {
      setResolvingLoc(true);
      getStructuredAddress(geoLoc.lat, geoLoc.lng)
        .then(({ area, city, state }) => {
          setHeaderLoc({
            lat: geoLoc.lat,
            lng: geoLoc.lng,
            label: labelFromAddress(area, city, state),
            shortLabel: area || city || 'Location',
          });
        })
        .finally(() => setResolvingLoc(false));
    }
  }, [isRealLocation, geoLoc, headerLoc, resolvingLoc]);

  const locationLabel = headerLoc ? headerLoc.shortLabel || headerLoc.label : 'Set location';

  const handleDetectHeaderLocation = async () => {
    showToast('Detecting your location...', 'info');
    try {
      const loc = await detectUserLocation();
      const label = labelFromAddress(loc.area, loc.city, loc.state);
      const shortLabel = loc.area || loc.city || 'Location';
      setHeaderLoc({ lat: loc.lat, lng: loc.lng, label, shortLabel });
      showToast(`Location updated to ${label}!`, 'success');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to detect location.';
      showToast(msg, 'error');
    }
  };

  return (
    <button
      type="button"
      onClick={handleDetectHeaderLocation}
      title={headerLoc ? headerLoc.label : 'Click to detect live location'}
      aria-label="Detect live location"
      className={`inline-flex items-center gap-1.5 h-9 px-3 rounded-full border border-plum/25 text-xs font-medium text-plum hover:bg-mint/35 transition-colors whitespace-nowrap shrink-0 max-w-[16ch] ${className}`}
    >
      <MapPin className="w-3.5 h-3.5 text-plum shrink-0" strokeWidth={1.75} />
      <span className="truncate">{locationLabel}</span>
    </button>
  );
}
