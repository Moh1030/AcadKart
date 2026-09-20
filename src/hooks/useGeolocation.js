import { useEffect, useState } from 'react';

export function useGeolocation() {
  // No hardcoded campus fallback — starts as null until the browser
  // actually reports a position. Consumers should treat `location === null`
  // as "not known yet" and handle it (e.g. skip distance sorting, show a
  // "enable location" prompt) rather than silently centering on some
  // default campus.
  const [location, setLocation] = useState(null);
  const [isRealLocation, setIsRealLocation] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!('geolocation' in navigator)) {
      setError('Geolocation not supported by this browser');
      return;
    }

    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setIsRealLocation(true);
        setError(null);
      },
      (err) => {
        setError(err.message);
        setIsRealLocation(false);
      },
      { enableHighAccuracy: true, maximumAge: 30000, timeout: 10000 }
    );

    return () => navigator.geolocation.clearWatch(watchId);
  }, []);

  return { location, isRealLocation, error };
}
