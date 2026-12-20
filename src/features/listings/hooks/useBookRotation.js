import { useCallback, useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { BOOK } from '@/features/listings/components/Home/listingBook.config';

const MAX_AUTO_PASSES = 2;

function preloadAndDecode(url, timeoutMs = 1500) {
  if (!url || typeof url !== 'string' || !/^https?:\/\//.test(url)) {
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    let settled = false;
    const done = () => {
      if (!settled) {
        settled = true;
        clearTimeout(timer);
        resolve();
      }
    };
    const timer = setTimeout(done, timeoutMs);
    const img = new Image();
    img.src = url;
    if (typeof img.decode === 'function') {
      img.decode().then(done).catch(done);
    } else {
      img.onload = done;
      img.onerror = done;
    }
  });
}

function getCoverUrl(item) {
  if (!item) return '';
  if (Array.isArray(item.images) && item.images.length > 0) return item.images[0];
  if (typeof item.images === 'string') return item.images;
  return '';
}

/**
 * useBookRotation — auto-turns the 3D open book with zero UI controls.
 * Pauses on hover, focus, hidden tab, and off-screen (IntersectionObserver).
 * WCAG 2.2.2 mitigation: stops automatically after 2 full passes through the items.
 */
export function useBookRotation(items = [], containerRef) {
  const prefersReduced = useReducedMotion();
  const count = items.length;

  const [index, setIndex] = useState(0);
  const [nextIndex, setNextIndex] = useState(0);
  const [isFlipping, setIsFlipping] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [isTabHidden, setIsTabHidden] = useState(
    typeof document !== 'undefined' ? document.visibilityState === 'hidden' : false
  );
  const [isInView, setIsInView] = useState(true);
  const [completedTurns, setCompletedTurns] = useState(0);

  const flipTimerRef = useRef(null);
  const dwellTimerRef = useRef(null);
  const isFlippingRef = useRef(false);
  const mountedRef = useRef(true);

  const safeIndex = count > 0 ? index % count : 0;
  const maxTurns = count * MAX_AUTO_PASSES;
  const stoppedAfterPasses = count >= 2 && completedTurns >= maxTurns;

  useEffect(() => {
    if (count === 0 || index >= count) {
      setIndex(0);
      setNextIndex(0);
      setCompletedTurns(0);
    }
  }, [count, index]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      clearTimeout(flipTimerRef.current);
      clearTimeout(dwellTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const onVis = () => setIsTabHidden(document.visibilityState === 'hidden');
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  useEffect(() => {
    const el = containerRef?.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const obs = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setIsInView(entry.intersectionRatio >= 0.3);
      },
      { threshold: [0, 0.3, 1] }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [containerRef]);

  // Preload next two images in the background
  useEffect(() => {
    if (count < 2) return;
    [items[(safeIndex + 1) % count], items[(safeIndex + 2) % count]].forEach((it) => {
      const url = getCoverUrl(it);
      if (url && /^https?:\/\//.test(url)) {
        const pre = new Image();
        pre.src = url;
      }
    });
  }, [safeIndex, count, items]);

  const startFlip = useCallback(async () => {
    if (count < 2 || isFlippingRef.current) return;
    const dest = (safeIndex + 1) % count;
    isFlippingRef.current = true;

    await preloadAndDecode(getCoverUrl(items[dest]), 1500);
    if (!mountedRef.current) {
      isFlippingRef.current = false;
      return;
    }

    if (prefersReduced) {
      setNextIndex(dest);
      setIndex(dest);
      setCompletedTurns((n) => n + 1);
      setIsFlipping(false);
      isFlippingRef.current = false;
      return;
    }

    setNextIndex(dest);
    setIsFlipping(true);

    clearTimeout(flipTimerRef.current);
    flipTimerRef.current = setTimeout(() => {
      if (!mountedRef.current) return;
      setIndex(dest);
      setCompletedTurns((n) => n + 1);
      setIsFlipping(false);
      isFlippingRef.current = false;
    }, BOOK.FLIP_MS);
  }, [count, safeIndex, items, prefersReduced]);

  const isPaused = isHovered || isFocused || isTabHidden || !isInView || stoppedAfterPasses;

  useEffect(() => {
    clearTimeout(dwellTimerRef.current);
    if (count < 2 || isPaused || isFlipping) return undefined;

    const delay = prefersReduced ? BOOK.REDUCED_DWELL_MS : BOOK.DWELL_MS;
    dwellTimerRef.current = setTimeout(startFlip, delay);
    return () => clearTimeout(dwellTimerRef.current);
  }, [count, isPaused, isFlipping, safeIndex, prefersReduced, startFlip]);

  const flipProps = {
    onMouseEnter: () => setIsHovered(true),
    onMouseLeave: () => setIsHovered(false),
    onFocusCapture: () => setIsFocused(true),
    onBlurCapture: (e) => {
      if (!e.currentTarget.contains(e.relatedTarget)) {
        setIsFocused(false);
      }
    },
  };

  return {
    index: safeIndex,
    nextIndex,
    isFlipping,
    isPaused,
    flipProps,
  };
}
