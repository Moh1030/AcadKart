import { useEffect, useState } from 'react';
import { detectUserLocation } from '@/utils/geo';

export function useGeolocation() {
  const [location, setLocation] = useState(null);
  const [isRealLocation, setIsRealLocation] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    let watchId = null;
    let mounted = true;

    async function initLocation() {
      let isDenied = false;
      if (typeof navigator !== 'undefined' && navigator.permissions && navigator.permissions.query) {
        try {
          const perm = await navigator.permissions.query({ name: 'geolocation' });
          if (perm.state === 'denied') {
            isDenied = true;
          }
        } catch (e) {
          // ignore
        }
      }

      if (!isDenied && 'geolocation' in navigator) {
        watchId = navigator.geolocation.watchPosition(
          (pos) => {
            if (mounted) {
              setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
              setIsRealLocation(true);
              setError(null);
            }
          },
          async () => {
            if (mounted) {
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
          { enableHighAccuracy: false, maximumAge: 60000, timeout: 5000 }
        );
      } else {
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
    }

    initLocation();

    return () => {
      mounted = false;
      if (watchId !== null && 'geolocation' in navigator) {
        navigator.geolocation.clearWatch(watchId);
      }
    };
  }, []);

  return { location, isRealLocation, error };
}
