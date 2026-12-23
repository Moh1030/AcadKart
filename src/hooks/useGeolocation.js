import { useGeolocationContext } from '@/contexts/GeolocationContext';

/**
 * Shared read-only geolocation hook backed by GeolocationProvider.
 * Avoids duplicate IP/GPS requests across ProductCard / filters / detail pages
 * and never triggers geolocation permission prompts on page load.
 */
export function useGeolocation() {
  return useGeolocationContext();
}
