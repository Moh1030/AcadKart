import { useContext } from 'react';
import { ListingsContext } from '@/contexts/ListingsContext';

export function useListings() {
  const ctx = useContext(ListingsContext);
  if (!ctx) throw new Error('useListings must be used within ListingsProvider');
  return ctx;
}
