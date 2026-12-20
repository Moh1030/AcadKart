import { createContext, useState, useEffect, useCallback } from 'react';
import { useListings } from '@/features/listings/hooks/useListings';
import { useAuth } from '@/features/auth/hooks/useAuth';

export const WishlistContext = createContext(null);

function normalizeEntries(raw) {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((entry) => {
      if (typeof entry === 'string') return { id: entry, priceAtSave: null };
      if (entry && typeof entry === 'object' && typeof entry.id === 'string') {
        return {
          id: entry.id,
          priceAtSave: typeof entry.priceAtSave === 'number' ? entry.priceAtSave : null,
        };
      }
      return null;
    })
    .filter(Boolean);
}

export function WishlistProvider({ children }) {
  const { listings, getListing, ensureListing } = useListings();
  const { user } = useAuth();
  const [entries, setEntries] = useState([]);

  const storageKey = user ? `wishlist_${user.id}` : 'wishlist_guest';

  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const normalized = normalizeEntries(JSON.parse(saved));
        setEntries(normalized);
        // Silently migrate legacy string array format
        localStorage.setItem(storageKey, JSON.stringify(normalized));
      } else {
        setEntries([]);
      }
    } catch {
      setEntries([]);
    }
  }, [storageKey]);

  // Ensure wishlisted items outside the 60 newest are fetched
  useEffect(() => {
    entries.forEach(({ id }) => {
      if (!listings.find((l) => l.id === id)) {
        ensureListing(id);
      }
    });
  }, [entries, listings, ensureListing]);

  const wishlist = entries.map((e) => e.id);

  const isInWishlist = useCallback(
    (listingId) => entries.some((e) => e.id === listingId),
    [entries]
  );

  const getSavedPrice = useCallback(
    (listingId) => {
      const found = entries.find((e) => e.id === listingId);
      return found ? found.priceAtSave : null;
    },
    [entries]
  );

  const toggleWishlist = useCallback(
    (listingId) => {
      setEntries((prev) => {
        const exists = prev.some((e) => e.id === listingId);
        let next;
        if (exists) {
          next = prev.filter((e) => e.id !== listingId);
        } else {
          const item = getListing(listingId);
          const priceAtSave =
            item && typeof item.price === 'number' ? item.price : null;
          next = [...prev, { id: listingId, priceAtSave }];
        }
        try {
          localStorage.setItem(storageKey, JSON.stringify(next));
        } catch {
          // ignore storage quota errors
        }
        return next;
      });
    },
    [getListing, storageKey]
  );

  const wishlistListings = entries
    .map(({ id }) => getListing(id))
    .filter(Boolean);

  return (
    <WishlistContext.Provider
      value={{ wishlist, entries, isInWishlist, getSavedPrice, toggleWishlist, wishlistListings }}
    >
      {children}
    </WishlistContext.Provider>
  );
}
