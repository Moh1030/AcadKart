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

export default function LocationBadge() {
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

  const locationLabel = headerLoc ? headerLoc.label : 'Set your location';
  const locationShortLabel = headerLoc ? (headerLoc.shortLabel || headerLoc.label) : 'Set location';

  const handleDetectHeaderLocation = async () => {
    showToast('Detecting your location...', 'info');
    try {
      const loc = await detectUserLocation();
      const label = labelFromAddress(loc.area, loc.city, loc.state);
      const shortLabel = loc.area || loc.city || 'Location';
      setHeaderLoc({
        lat: loc.lat,
        lng: loc.lng,
        label,
        shortLabel,
      });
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
      className="flex items-center gap-1.5 text-plum/75 hover:text-plum transition-colors shrink-0 max-w-[120px] sm:max-w-[155px] text-left outline-none group"
      title="Click to detect live location"
      aria-label="Detect live location"
    >
      <MapPin className="w-4 h-4 text-plum shrink-0" strokeWidth={1.75} />
      <div className="min-w-0 leading-tight">
        <span className="hidden sm:block font-mono text-[9px] text-plum/55 uppercase tracking-wider">
          Location
        </span>
        <span className="font-semibold truncate text-[11px] text-plum block sm:inline">
          <span className="hidden sm:inline">{locationLabel}</span>
          <span className="sm:hidden">{locationShortLabel}</span>
        </span>
      </div>
    </button>
  );
}
