import { Link } from 'react-router-dom';
import { Store } from 'lucide-react';
import { BRAND } from '@/config/brand';

export function BrandTile({ size = 'md', className = '' }) {
  const dims = size === 'lg' ? 'w-12 h-12' : 'w-9 h-9';
  const iconDims = size === 'lg' ? 'w-6 h-6' : 'w-5 h-5';
  return (
    <span
      className={`${dims} rounded-[10px] bg-mint border-[1.5px] border-plum text-plum inline-flex items-center justify-center shrink-0 ${className}`}
    >
      <Store className={iconDims} strokeWidth={1.75} />
    </span>
  );
}

export function BrandWordmark({
  onPlum = false,
  className = '',
  sizeStyle,
  tight = false,
}) {
  return (
    <span
      className={`font-wordmark not-italic leading-none inline-flex items-baseline ${
        tight ? 'tracking-[-0.06em]' : 'tracking-[-0.045em]'
      } ${onPlum ? 'text-cream' : 'text-plum'} ${className}`}
      style={sizeStyle}
    >
      {BRAND.name}
      <span
        aria-hidden="true"
        className="inline-block rounded-full bg-mint border-[1.5px] border-plum shrink-0 ml-[0.06em]"
        style={{ width: '0.3em', height: '0.3em' }}
      />
    </span>
  );
}

export default function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2.5 shrink-0 group">
      <BrandTile className="transition-transform duration-150 group-hover:scale-105" />
      <BrandWordmark
        sizeStyle={{ fontSize: 'clamp(1.35rem, 1.1rem + 0.6vw, 2rem)' }}
      />
    </Link>
  );
}
