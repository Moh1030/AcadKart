import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { useListings } from '@/features/listings/hooks/useListings';
import { formatListingPrice } from '@/utils/format';
import { BrandTile, BrandWordmark } from '@/components/layout/Header/Logo';
import ListingImage from '@/components/ui/ListingImage';

const MAX_ITEMS = 8;
const DEG_PER_SEC = 360 / 40;
const PHOTO_PCT = 23;
const RADIUS_PCT = 36.5;
const FIXED_TILTS = [-3.5, 2.5, -2, 4, -3, 1.5, -4, 3];

function getCoverUrl(item) {
  if (Array.isArray(item?.images) && item.images.length > 0) return item.images[0];
  if (typeof item?.images === 'string') return item.images;
  return '';
}

export default function ProductOrbit() {
  const { listings, loading } = useListings();
  const prefersReduced = useReducedMotion();
  const navigate = useNavigate();

  const items = useMemo(
    () =>
      listings
        .filter((l) => !l.status || l.status === 'active')
        .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
        .slice(0, MAX_ITEMS),
    [listings]
  );

  const [activeId, setActiveId] = useState(null);
  const [angle, setAngle] = useState(0);

  const rootRef = useRef(null);
  const angleRef = useRef(0);
  const speedRef = useRef(prefersReduced ? 0 : DEG_PER_SEC);
  const lastTsRef = useRef(0);
  const stoppedRef = useRef(false);
  const touchSelectedRef = useRef(null);

  const activeItem = useMemo(
    () => items.find((item) => item.id === activeId) || null,
    [items, activeId]
  );

  stoppedRef.current = Boolean(prefersReduced || activeId);

  useEffect(() => {
    if (prefersReduced || items.length === 0) return undefined;

    let rafId;
    lastTsRef.current = 0;

    const tick = (ts) => {
      if (lastTsRef.current === 0) lastTsRef.current = ts;
      const dt = Math.min(0.05, (ts - lastTsRef.current) / 1000);
      lastTsRef.current = ts;

      const targetSpeed = stoppedRef.current ? 0 : DEG_PER_SEC;
      // Smoothly coast to a stop on hover/focus
      speedRef.current += (targetSpeed - speedRef.current) * (1 - Math.exp(-dt * 4.5));

      if (Math.abs(speedRef.current) > 0.02) {
        angleRef.current = (angleRef.current + speedRef.current * dt) % 360;
        setAngle(angleRef.current);
      } else if (targetSpeed === 0) {
        speedRef.current = 0;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [prefersReduced, items.length]);

  useEffect(() => {
    if (!activeId) return undefined;
    const onPointerDown = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) {
        touchSelectedRef.current = null;
        setActiveId(null);
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [activeId]);

  const handleItemClick = (e, item) => {
    const isTouch = e.nativeEvent?.pointerType === 'touch' || window.matchMedia('(hover: none)').matches;
    if (isTouch && touchSelectedRef.current !== item.id) {
      e.preventDefault();
      touchSelectedRef.current = item.id;
      setActiveId(item.id);
      return;
    }
    touchSelectedRef.current = null;
    navigate(`/listing/${item.id}`);
  };

  return (
    <div
      ref={rootRef}
      className="relative mx-auto lg:ml-auto lg:mr-0 aspect-square select-none"
      style={{
        width: 'min(100%, calc(100svh - var(--header-h) - 2rem), 44rem)',
        containerType: 'inline-size',
      }}
      onMouseLeave={() => {
        if (touchSelectedRef.current === null) setActiveId(null);
      }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute rounded-full border border-dashed border-plum/30"
        style={{ inset: `${50 - RADIUS_PCT}%` }}
      />

      {/* Centre: selected listing details or floating brand mark */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-4">
        <div
          className="text-center flex flex-col items-center justify-center gap-2"
          style={{ maxWidth: '46cqw' }}
        >
          {activeItem ? (
            <>
              <p
                className="font-display font-semibold text-plum leading-snug line-clamp-2"
                style={{ fontSize: 'clamp(0.875rem, 4.4cqw, 1.5rem)' }}
              >
                {activeItem.title}
              </p>
              <span
                className="inline-block px-3 py-1 rounded-full bg-plum text-cream font-mono font-medium leading-none"
                style={{ fontSize: 'clamp(0.75rem, 3.2cqw, 1.05rem)' }}
              >
                {formatListingPrice(activeItem)}
              </span>
            </>
          ) : (
            <motion.div
              animate={prefersReduced ? undefined : { y: [-5, 5, -5] }}
              transition={
                prefersReduced
                  ? undefined
                  : { duration: 4, repeat: Infinity, ease: 'easeInOut' }
              }
              className="flex flex-col items-center gap-2"
            >
              <BrandTile size="lg" />
              <BrandWordmark
                sizeStyle={{ fontSize: 'clamp(1rem, 5cqw, 2.15rem)' }}
              />
            </motion.div>
          )}
        </div>
      </div>

      {loading &&
        Array.from({ length: 6 }, (_, i) => {
          const rad = ((i * 360) / 6 - 90) * (Math.PI / 180);
          return (
            <span
              key={i}
              aria-hidden="true"
              className="absolute rounded-full border border-plum/20 animate-shimmer"
              style={{
                width: `${PHOTO_PCT}%`,
                height: `${PHOTO_PCT}%`,
                left: `${50 + RADIUS_PCT * Math.cos(rad)}%`,
                top: `${50 + RADIUS_PCT * Math.sin(rad)}%`,
                transform: 'translate(-50%, -50%)',
              }}
            />
          );
        })}

      {!loading &&
        items.map((item, idx) => {
          const rad = (angle + (idx * 360) / items.length - 90) * (Math.PI / 180);
          const x = 50 + RADIUS_PCT * Math.cos(rad);
          const y = 50 + RADIUS_PCT * Math.sin(rad);
          const tilt = FIXED_TILTS[idx % FIXED_TILTS.length];
          const isActive = item.id === activeId;

          return (
            <Link
              key={item.id}
              to={`/listing/${item.id}`}
              aria-label={`${item.title}, ${formatListingPrice(item)}`}
              onClick={(e) => handleItemClick(e, item)}
              onMouseEnter={() => {
                touchSelectedRef.current = null;
                setActiveId(item.id);
              }}
              onFocus={() => setActiveId(item.id)}
              onBlur={() => setActiveId(null)}
              className={`absolute rounded-full overflow-hidden bg-mint border-[1.5px] transition-[transform,border-color] duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-plum ${
                isActive ? 'border-plum z-20' : 'border-plum/35 z-10'
              }`}
              style={{
                width: `${PHOTO_PCT}%`,
                height: `${PHOTO_PCT}%`,
                left: `${x}%`,
                top: `${y}%`,
                transform: `translate(-50%, -50%) rotate(${tilt}deg) scale(${isActive ? 1.12 : 1})`,
              }}
            >
              <ListingImage
                src={getCoverUrl(item)}
                alt={item.title}
                category={item.category}
                title={item.title}
                eager={idx < 4}
              />
            </Link>
          );
        })}
    </div>
  );
}
