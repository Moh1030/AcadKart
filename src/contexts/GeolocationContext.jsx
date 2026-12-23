import { createContext, useContext, useEffect, useState } from 'react';
import { loadAkLocation } from '@/utils/landmark';

const GeolocationContext = createContext({
  location: null,
  isRealLocation: false,
  error: null,
});

function readSavedCoords() {
  const saved = loadAkLocation();
  if (saved && Number.isFinite(saved.lat) && Number.isFinite(saved.lng)) {
    return { lat: saved.lat, lng: saved.lng };
  }
  return null;
}

/**
 * Single shared location provider.
 * Does NOT auto-prompt browser geolocation or call IP APIs on page load —
 * only reacts to the user's saved `ak_location` (from LocationBadge).
 */
export function GeolocationProvider({ children }) {
  const [location, setLocation] = useState(readSavedCoords);
  const [error, setError] = useState(null);

  useEffect(() => {
    const sync = () => {
      setLocation(readSavedCoords());
      setError(null);
    };

    window.addEventListener('ak-location-change', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('ak-location-change', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  return (
    <GeolocationContext.Provider
      value={{
        location,
        isRealLocation: Boolean(location),
        error,
      }}
    >
      {children}
    </GeolocationContext.Provider>
  );
}

export function useGeolocationContext() {
  return useContext(GeolocationContext);
}
