import { useEffect, useState } from 'react';
import { detectUserLocation } from '@/utils/geo';

export function useGeolocation() {
  const [location, setLocation] = useState(null);
  const [isRealLocation, setIsRealLocation] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    let watchId = null;
    let mounted = true;

    if ('geolocation' in navigator) {
      watchId = navigator.geolocation.watchPosition(
        (pos) => {
          if (mounted) {
            setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
            setIsRealLocation(true);
            setError(null);
          }
        },
        async () => {
          // Fallback to multi-stage detection (IP fallback) if watchPosition fails/times out
          if (mounted && !location) {
            try {
              const res = await detectUserLocation();
              if (mounted) {
                setLocation({ lat: res.lat, lng: res.lng });
                setIsRealLocation(true);
                setError(null);
              }
            } catch (err) {
              if (mounted) {
                setError(err instanceof Error ? err.message : 'Location detection failed');
                setIsRealLocation(false);
              }
            }
          }
        },
        { enableHighAccuracy: false, maximumAge: 60000, timeout: 10000 }
      );
    } else {
      detectUserLocation()
        .then((res) => {
          if (mounted) {
            setLocation({ lat: res.lat, lng: res.lng });
            setIsRealLocation(true);
            setError(null);
          }
        })
        .catch((err) => {
          if (mounted) {
            setError(err.message);
            setIsRealLocation(false);
          }
        });
    }

    return () => {
      mounted = false;
      if (watchId !== null && 'geolocation' in navigator) {
        navigator.geolocation.clearWatch(watchId);
      }
    };
  }, []);

  return { location, isRealLocation, error };
}
