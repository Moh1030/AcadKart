import { createContext, useEffect, useState, useCallback } from 'react';
import {
  subscribeToListings,
  addListingDoc,
  markListingSold,
  markListingActive,
  deleteListingDoc,
  incrementListingViews,
  updateListingDoc,
} from '@/features/listings/services/listings.service';

export const ListingsContext = createContext(null);

export function ListingsProvider({ children }) {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);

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
    (id) => listings.find((l) => l.id === id),
    [listings]
  );

  const addListing = useCallback(
    async (listing) => await addListingDoc(listing),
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
    await updateListingDoc(id, updates);
  }, []);

  return (
    <ListingsContext.Provider
      value={{ listings, loading, getListing, addListing, markSold, markActive, deleteListing, incrementViews, updateListing }}
    >
      {children}
    </ListingsContext.Provider>
  );
}
