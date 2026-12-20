import { useCallback, useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { BOOK } from '@/features/listings/components/Home/listingBook.config';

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
 * useBookRotation — manages open-book spread index, 3D page-turn direction,
 * image preloading/decoding with 1.5s timeout, and WCAG 2.2.2 pausing.
 */
export function useBookRotation(items = [], containerRef) {
  const prefersReduced = useReducedMotion();
  const count = items.length;

  const [index, setIndex] = useState(0);
  const [targetIndex, setTargetIndex] = useState(0);
  const [direction, setDirection] = useState(1); // 1 = forward, -1 = backward
  const [isFlipping, setIsFlipping] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [isTabHidden, setIsTabHidden] = useState(
    typeof document !== 'undefined' ? document.visibilityState === 'hidden' : false
  );
  const [isInView, setIsInView] = useState(true);
  const [lastNavManual, setLastNavManual] = useState(false);

  const flipTimerRef = useRef(null);
  const dwellTimerRef = useRef(null);
  const isFlippingRef = useRef(false);
  const mountedRef = useRef(true);

  const safeIndex = count > 0 ? index % count : 0;
  const nextIndex = count > 1 ? (safeIndex + 1) % count : safeIndex;
  const prevIndex = count > 1 ? (safeIndex - 1 + count) % count : safeIndex;

  // Keep index valid if item list shrinks
  useEffect(() => {
    if (count === 0) {
      setIndex(0);
      setTargetIndex(0);
    } else if (index >= count) {
      setIndex(0);
      setTargetIndex(0);
    }
  }, [count, index]);

  // Track unmount
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      clearTimeout(flipTimerRef.current);
      clearTimeout(dwellTimerRef.current);
    };
  }, []);

  // Track tab visibility
  useEffect(() => {
    const onVis = () => setIsTabHidden(document.visibilityState === 'hidden');
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  // Pause when off-screen (threshold 0.3)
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
    const u1 = getCoverUrl(items[(safeIndex + 1) % count]);
    const u2 = getCoverUrl(items[(safeIndex + 2) % count]);
    if (u1) {
      const i1 = new Image();
      i1.src = u1;
    }
    if (u2) {
      const i2 = new Image();
      i2.src = u2;
    }
  }, [safeIndex, count, items]);

  const startFlip = useCallback(
    async (dest, dir, manual) => {
      if (count < 2 || isFlippingRef.current) return;
      if (dest === safeIndex) return;

      isFlippingRef.current = true;
      setLastNavManual(manual);

      // Ensure destination image is decoded (1.5s timeout fallback)
      const destUrl = getCoverUrl(items[dest]);
      await preloadAndDecode(destUrl, 1500);
      if (!mountedRef.current) {
        isFlippingRef.current = false;
        return;
      }

      if (prefersReduced) {
        setDirection(dir);
        setTargetIndex(dest);
        setIndex(dest);
        setIsFlipping(false);
        isFlippingRef.current = false;
        return;
      }

      setDirection(dir);
      setTargetIndex(dest);
      setIsFlipping(true);

      clearTimeout(flipTimerRef.current);
      flipTimerRef.current = setTimeout(() => {
        if (!mountedRef.current) return;
        // Commit the new index and clear flipping in the same render cycle so there is no flash
        setIndex(dest);
        setIsFlipping(false);
        isFlippingRef.current = false;
      }, BOOK.FLIP_MS);
    },
    [count, safeIndex, items, prefersReduced]
  );

  const next = useCallback(() => {
    startFlip(nextIndex, 1, true);
  }, [startFlip, nextIndex]);

  const prev = useCallback(() => {
    startFlip(prevIndex, -1, true);
  }, [startFlip, prevIndex]);

  const goTo = useCallback(
    (i) => {
      if (count < 2) return;
      const clamped = ((i % count) + count) % count;
      const dir = clamped >= safeIndex ? 1 : -1;
      startFlip(clamped, dir, true);
    },
    [count, safeIndex, startFlip]
  );

  const togglePause = useCallback(() => {
    setUserPaused((p) => !p);
  }, []);

  const isPaused = userPaused || isHovered || isFocused || isTabHidden || !isInView;

  // Single auto-advance timer — never stacks, clears on pause/unmount
  useEffect(() => {
    clearTimeout(dwellTimerRef.current);
    if (count < 2 || isPaused || isFlipping) return undefined;

    const delay = prefersReduced ? BOOK.REDUCED_DWELL_MS : BOOK.DWELL_MS;
    dwellTimerRef.current = setTimeout(() => {
      startFlip((safeIndex + 1) % count, 1, false);
    }, delay);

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
    nextIndex: targetIndex,
    direction,
    isFlipping,
    isPaused,
    userPaused,
    lastNavManual,
    next,
    prev,
    goTo,
    togglePause,
    flipProps,
  };
}
