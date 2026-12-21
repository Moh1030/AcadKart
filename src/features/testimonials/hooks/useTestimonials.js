import { useCallback, useEffect, useState } from 'react';
import {
  fetchApprovedTestimonials,
  fetchApprovedCount,
} from '@/features/testimonials/services/testimonials.service';

const CACHE_KEY = 'ak_testimonials_cache_v1';
const CACHE_TTL_MS = 10 * 60 * 1000;

function readCache() {
  try {
    const raw = sessionStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || Date.now() > parsed.expiresAt) return null;
    return parsed;
  } catch {
    return null;
  }
}

function writeCache(items, count) {
  try {
    sessionStorage.setItem(
      CACHE_KEY,
      JSON.stringify({ items, count, expiresAt: Date.now() + CACHE_TTL_MS })
    );
  } catch {
    // ignore storage errors
  }
}

export function clearTestimonialsCache() {
  try {
    sessionStorage.removeItem(CACHE_KEY);
  } catch {
    // ignore storage errors
  }
}

const DEV_SAMPLE_ITEMS = import.meta.env.DEV
  ? [
      {
        id: 'sample-1',
        userId: 'sample-1',
        name: 'Sample Student One',
        avatarUrl: '',
        college: 'Sample College',
        verified: true,
        rating: 5,
        role: 'bought',
        text: 'Picked up three semester textbooks near the library entrance in ten minutes flat.',
        createdAt: Date.now() - 2 * 86400000,
        status: 'approved',
      },
      {
        id: 'sample-2',
        userId: 'sample-2',
        name: 'Sample Student Two',
        avatarUrl: '',
        college: 'Sample College',
        verified: true,
        rating: 5,
        role: 'sold',
        text: 'Cleared out my entire hostel room before summer break without spamming group chats.',
        createdAt: Date.now() - 4 * 86400000,
        status: 'approved',
      },
      {
        id: 'sample-3',
        userId: 'sample-3',
        name: 'Sample Student Three',
        avatarUrl: '',
        college: 'Sample College',
        verified: false,
        rating: 4,
        role: 'rented',
        text: 'Rented a scientific calculator for exam week instead of buying a brand new one.',
        createdAt: Date.now() - 6 * 86400000,
        status: 'approved',
      },
      {
        id: 'sample-4',
        userId: 'sample-4',
        name: 'Sample Student Four',
        avatarUrl: '',
        college: 'Sample College',
        verified: true,
        rating: 5,
        role: 'bought',
        text: 'Found a working cycle two hostels away and met in the daytime at the main gate.',
        createdAt: Date.now() - 9 * 86400000,
        status: 'approved',
      },
      {
        id: 'sample-5',
        userId: 'sample-5',
        name: 'Sample Student Five',
        avatarUrl: '',
        college: 'Sample College',
        verified: true,
        rating: 5,
        role: 'sold',
        text: 'In-app offer tickets saved so much awkward back and forth before meeting up.',
        createdAt: Date.now() - 11 * 86400000,
        status: 'approved',
      },
      {
        id: 'sample-6',
        userId: 'sample-6',
        name: 'Sample Student Six',
        avatarUrl: '',
        college: 'Sample College',
        verified: true,
        rating: 4,
        role: 'rented',
        text: 'Borrowed a lab coat and drafter for the semester with a clear refundable deposit.',
        createdAt: Date.now() - 14 * 86400000,
        status: 'approved',
      },
      {
        id: 'sample-7',
        userId: 'sample-7',
        name: 'Sample Student Seven',
        avatarUrl: '',
        college: 'Sample College',
        verified: true,
        rating: 5,
        role: 'bought',
        text: 'Knowing everyone on the board is verified made buying electronics way less stressful.',
        createdAt: Date.now() - 18 * 86400000,
        status: 'approved',
      },
      {
        id: 'sample-8',
        userId: 'sample-8',
        name: 'Sample Student Eight',
        avatarUrl: '',
        college: 'Sample College',
        verified: true,
        rating: 5,
        role: 'sold',
        text: 'Passed my old desk lamp and notes directly to a junior from the same branch.',
        createdAt: Date.now() - 21 * 86400000,
        status: 'approved',
      },
    ]
  : null;

/**
 * One-time fetch cached in sessionStorage for 10 minutes (~2 Firestore reads per session).
 * Strictly dev-only `?previewTestimonials=1` path is tree-shaken out of production builds.
 */
export function useTestimonials() {
  const isDevPreview = import.meta.env.DEV
    ? typeof window !== 'undefined' &&
      new URLSearchParams(window.location.search).get('previewTestimonials') === '1'
    : false;

  const [items, setItems] = useState([]);
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(!isDevPreview);

  const load = useCallback(async (bypassCache = false) => {
    if (import.meta.env.DEV && isDevPreview && DEV_SAMPLE_ITEMS) {
      setItems(DEV_SAMPLE_ITEMS);
      setCount(DEV_SAMPLE_ITEMS.length);
      setLoading(false);
      return;
    }

    if (!bypassCache) {
      const cached = readCache();
      if (cached) {
        setItems(Array.isArray(cached.items) ? cached.items : []);
        setCount(Number(cached.count) || 0);
        setLoading(false);
        return;
      }
    }

    setLoading(true);
    try {
      const [list, total] = await Promise.all([
        fetchApprovedTestimonials(12),
        fetchApprovedCount(),
      ]);
      setItems(list);
      setCount(total);
      writeCache(list, total);
    } catch {
      setItems([]);
      setCount(0);
    } finally {
      setLoading(false);
    }
  }, [isDevPreview]);

  useEffect(() => {
    load(false);
  }, [load]);

  return {
    items,
    count,
    loading,
    isPreview: import.meta.env.DEV ? isDevPreview : false,
    reload: () => load(true),
  };
}
