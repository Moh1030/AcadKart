import { createContext, useState, useEffect } from 'react';
import { useListings } from '@/features/listings/hooks/useListings';
import { useAuth } from '@/features/auth/hooks/useAuth';

export const WishlistContext = createContext(null);

export function WishlistProvider({ children }) {
  const { listings, getListing, ensureListing } = useListings();
  const { user } = useAuth();
  const [wishlist, setWishlist] = useState([]);

  useEffect(() => {
    const key = user ? `wishlist_${user.id}` : 'wishlist_guest';
    const saved = localStorage.getItem(key);
    if (saved) {
      try {
        setWishlist(JSON.parse(saved));
      } catch (e) {
        setWishlist([]);
      }
    } else {
      setWishlist([]);
    }
  }, [user]);

  // Ensure wishlisted items outside the 60 newest are fetched
  useEffect(() => {
    wishlist.forEach((id) => {
      if (!listings.find((l) => l.id === id)) {
        ensureListing(id);
      }
    });
  }, [wishlist, listings, ensureListing]);

  const isInWishlist = (listingId) => wishlist.includes(listingId);

  const toggleWishlist = (listingId) => {
    setWishlist((prev) => {
      const next = prev.includes(listingId)
        ? prev.filter((id) => id !== listingId)
        : [...prev, listingId];
      const key = user ? `wishlist_${user.id}` : 'wishlist_guest';
      localStorage.setItem(key, JSON.stringify(next));
      return next;
    });
  };

  const wishlistListings = wishlist
    .map((id) => getListing(id))
    .filter(Boolean);

  return (
    <WishlistContext.Provider value={{ wishlist, isInWishlist, toggleWishlist, wishlistListings }}>
      {children}
    </WishlistContext.Provider>
  );
}
