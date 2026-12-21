import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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

function detectLowEndDevice() {
  if (typeof navigator === 'undefined') return false;
  const cores = navigator.hardwareConcurrency;
  const mem = navigator.deviceMemory;
  return (typeof cores === 'number' && cores <= 4) || (typeof mem === 'number' && mem <= 4);
}

/**
 * useBookRotation — auto-turns the 3D open book indefinitely (zero UI controls).
 * - Loops forever; wraps from last -> first with a rapid 4-leaf reverse "riffle back".
 * - Pauses on hover, focus, hidden tab, and when off-screen (IntersectionObserver).
 * - Preloads next two images and decodes destination (1.5s timeout) before turning.
 * - Detects low-end devices and supports automatic strip-count halving on frame drops.
 */
export function useBookRotation(items = [], containerRef) {
  const prefersReduced = useReducedMotion();
  const count = items.length;

  const isLowEnd = useMemo(() => detectLowEndDevice(), []);
  const [stripHalved, setStripHalved] = useState(false);

  const [index, setIndex] = useState(0);
  const [nextIndex, setNextIndex] = useState(0);
  const [isFlipping, setIsFlipping] = useState(false);
  const [isRiffling, setIsRiffling] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [isTabHidden, setIsTabHidden] = useState(
    typeof document !== 'undefined' ? document.visibilityState === 'hidden' : false
  );
  const [isInView, setIsInView] = useState(true);

  const flipTimerRef = useRef(null);
  const riffleSwapTimerRef = useRef(null);
  const dwellTimerRef = useRef(null);
  const busyRef = useRef(false);
  const mountedRef = useRef(true);

  const safeIndex = count > 0 ? index % count : 0;

  useEffect(() => {
    if (count === 0 || index >= count) {
      setIndex(0);
      setNextIndex(0);
    }
  }, [count, index]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      clearTimeout(flipTimerRef.current);
      clearTimeout(riffleSwapTimerRef.current);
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
    if (count < 2 || busyRef.current) return;
    const dest = (safeIndex + 1) % count;
    const isWrapToFirst = count >= 2 && safeIndex === count - 1 && dest === 0;
    busyRef.current = true;

    await preloadAndDecode(getCoverUrl(items[dest]), 1500);
    if (!mountedRef.current) {
      busyRef.current = false;
      return;
    }

    if (prefersReduced) {
      setNextIndex(dest);
      setIndex(dest);
      busyRef.current = false;
      return;
    }

    if (isWrapToFirst) {
      const totalRiffleMs =
        (BOOK.RIFFLE_COUNT - 1) * BOOK.RIFFLE_STAGGER_MS + BOOK.RIFFLE_LEAF_MS + 40;
      setNextIndex(0);
      setIsRiffling(true);

      clearTimeout(riffleSwapTimerRef.current);
      riffleSwapTimerRef.current = setTimeout(() => {
        if (!mountedRef.current) return;
        setIndex(0);
      }, Math.round(totalRiffleMs * 0.55));

      clearTimeout(flipTimerRef.current);
      flipTimerRef.current = setTimeout(() => {
        if (!mountedRef.current) return;
        setIndex(0);
        setIsRiffling(false);
        busyRef.current = false;
      }, totalRiffleMs);
      return;
    }

    setNextIndex(dest);
    setIsFlipping(true);

    clearTimeout(flipTimerRef.current);
    flipTimerRef.current = setTimeout(() => {
      if (!mountedRef.current) return;
      setIndex(dest);
      setIsFlipping(false);
      busyRef.current = false;
    }, BOOK.FLIP_MS);
  }, [count, safeIndex, items, prefersReduced]);

  const isBusy = isFlipping || isRiffling;
  const isPaused = isHovered || isFocused || isTabHidden || !isInView;

  useEffect(() => {
    clearTimeout(dwellTimerRef.current);
    if (count < 2 || isPaused || isBusy) return undefined;

    const delay = prefersReduced ? BOOK.REDUCED_DWELL_MS : BOOK.DWELL_MS;
    dwellTimerRef.current = setTimeout(startFlip, delay);
    return () => clearTimeout(dwellTimerRef.current);
  }, [count, isPaused, isBusy, safeIndex, prefersReduced, startFlip]);

  const reportLowPerf = useCallback(() => {
    setStripHalved(true);
  }, []);

  const desktopStrips = useMemo(() => {
    const base = isLowEnd || prefersReduced ? BOOK.LEAF_STRIPS_LOW_END : BOOK.LEAF_STRIPS_DESKTOP;
    return stripHalved ? Math.max(4, Math.floor(base / 2)) : base;
  }, [isLowEnd, prefersReduced, stripHalved]);

  const mobileStrips = useMemo(() => {
    const base = isLowEnd || prefersReduced ? BOOK.LEAF_STRIPS_LOW_END : BOOK.LEAF_STRIPS_MOBILE;
    return stripHalved ? Math.max(4, Math.floor(base / 2)) : base;
  }, [isLowEnd, prefersReduced, stripHalved]);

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
    isRiffling,
    isBusy,
    isHovered,
    isPaused,
    isLowEnd,
    desktopStrips,
    mobileStrips,
    reportLowPerf,
    flipProps,
  };
}
