import { createContext, useEffect, useState, useCallback, useRef } from 'react';
import {
  subscribeToListings,
  addListingDoc,
  markListingSold,
  markListingActive,
  deleteListingDoc,
  incrementListingViews,
  updateListingDoc,
  fetchListingById,
} from '@/features/listings/services/listings.service';

export const ListingsContext = createContext(null);

export function ListingsProvider({ children }) {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [extra, setExtra] = useState({});
  const requestedRef = useRef({});

  useEffect(() => {
    const unsubscribe = subscribeToListings(
      (data) => {
        setListings(data);
        setLoading(false);
      },
      (err) => {
        console.error('Listings snapshot error:', err);
        setLoading(false);
      }
    );
    return () => unsubscribe();
  }, []);

  const getListing = useCallback(
    (id) => {
      const found = listings.find((l) => l.id === id);
      if (found) return found;
      return extra[id] || undefined;
    },
    [listings, extra]
  );

  const ensureListing = useCallback(
    async (id) => {
      if (!id || requestedRef.current[id]) return;
      requestedRef.current[id] = true;
      try {
        const result = await fetchListingById(id);
        if (result) {
          setExtra((prev) => ({ ...prev, [id]: result }));
        }
      } catch (e) {
        console.warn('Failed to fetch listing', id, e);
      }
    },
    []
  );

  const cleanUndefined = (obj) =>
    Object.fromEntries(Object.entries(obj || {}).filter(([, v]) => v !== undefined));

  const addListing = useCallback(
    async (listing) => await addListingDoc(cleanUndefined(listing)),
    []
  );

  const markSold = useCallback(async (id) => {
    await markListingSold(id);
  }, []);

  const markActive = useCallback(async (id) => {
    await markListingActive(id);
  }, []);

  const deleteListing = useCallback(async (id) => {
    await deleteListingDoc(id);
  }, []);

  const incrementViews = useCallback(async (id) => {
    await incrementListingViews(id);
  }, []);

  const updateListing = useCallback(async (id, updates) => {
    await updateListingDoc(id, cleanUndefined(updates));
  }, []);

  return (
    <ListingsContext.Provider
      value={{ listings, loading, getListing, ensureListing, addListing, markSold, markActive, deleteListing, incrementViews, updateListing }}
    >
      {children}
    </ListingsContext.Provider>
  );
}
