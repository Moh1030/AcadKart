import { Loader2 } from 'lucide-react';
import { BrandTile, BrandWordmark } from '@/components/layout/Header/Logo';

export default function BrandedLoader({ label = 'Loading...', fullScreen = false }) {
  return (
    <div
      className={`flex flex-col items-center justify-center gap-3 p-6 ${
        fullScreen ? 'min-h-screen bg-cream' : 'min-h-[360px]'
      }`}
      role="status"
      aria-live="polite"
    >
      <BrandTile size="lg" />
      <BrandWordmark className="text-2xl" />
      <div className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.12em] text-plum">
        <Loader2 className="w-4 h-4 animate-spin text-plum" strokeWidth={1.75} />
        <span>{label}</span>
      </div>
    </div>
  );
}
