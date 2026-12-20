import { useEffect, useState } from 'react';
import { detectUserLocation } from '@/utils/geo';
import { loadAkLocation } from '@/utils/landmark';

export function useGeolocation() {
  const [location, setLocation] = useState(() => {
    const saved = loadAkLocation();
    return saved && Number.isFinite(saved.lat) && Number.isFinite(saved.lng)
      ? { lat: saved.lat, lng: saved.lng }
      : null;
  });
  const [isRealLocation, setIsRealLocation] = useState(() => {
    const saved = loadAkLocation();
    return Boolean(saved && Number.isFinite(saved.lat) && Number.isFinite(saved.lng));
  });
  const [error, setError] = useState(null);

  useEffect(() => {
    let watchId = null;
    let mounted = true;

    const syncFromAk = () => {
      const saved = loadAkLocation();
      if (saved && Number.isFinite(saved.lat) && Number.isFinite(saved.lng)) {
        if (watchId !== null && 'geolocation' in navigator) {
          navigator.geolocation.clearWatch(watchId);
          watchId = null;
        }
        if (mounted) {
          setLocation({ lat: saved.lat, lng: saved.lng });
          setIsRealLocation(true);
          setError(null);
        }
        return true;
      }
      return false;
    };

    const onAkChange = () => {
      const hasSaved = syncFromAk();
      if (!hasSaved && mounted) {
        setLocation(null);
        setIsRealLocation(false);
      }
    };

    window.addEventListener('ak-location-change', onAkChange);
    window.addEventListener('storage', onAkChange);

    async function initLocation() {
      // Priority 1: Use manually chosen / cached ak_location with coords — skip browser GPS prompt
      if (syncFromAk()) return;

      let isDenied = false;
      if (typeof navigator !== 'undefined' && navigator.permissions && navigator.permissions.query) {
        try {
          const perm = await navigator.permissions.query({ name: 'geolocation' });
          if (perm.state === 'denied') isDenied = true;
        } catch {
          // ignore
        }
      }

      if (!isDenied && 'geolocation' in navigator) {
        watchId = navigator.geolocation.watchPosition(
          (pos) => {
            if (mounted && !loadAkLocation()?.lat) {
              setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
              setIsRealLocation(true);
              setError(null);
            }
          },
          async () => {
            if (mounted && !loadAkLocation()?.lat) {
              try {
                const res = await detectUserLocation();
                if (mounted && !loadAkLocation()?.lat) {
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
          if (mounted && !loadAkLocation()?.lat) {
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
      window.removeEventListener('ak-location-change', onAkChange);
      window.removeEventListener('storage', onAkChange);
      if (watchId !== null && 'geolocation' in navigator) {
        navigator.geolocation.clearWatch(watchId);
      }
    };
  }, []);

  return { location, isRealLocation, error };
}
