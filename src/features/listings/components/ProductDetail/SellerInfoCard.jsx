import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BadgeCheck, ArrowRight } from 'lucide-react';

/**
 * Compact seller row (not a card) for /listing/:id.
 * Privacy: renders only public fields (avatar, name, verified, college, rating/count).
 */
export default function SellerInfoCard({ seller }) {
  const [imgFailed, setImgFailed] = useState(false);

  if (!seller) return null;

  const hasRating = typeof seller.rating === 'number' && typeof seller.ratingCount === 'number' && seller.ratingCount > 0;
  const initial = (seller.name || 'S').trim().charAt(0).toUpperCase();
  const hasAvatar = typeof seller.avatarUrl === 'string' && /^https?:\/\//.test(seller.avatarUrl) && !imgFailed;

  return (
    <Link
      to={`/profile/${seller.id}`}
      className="group flex items-center gap-3.5 py-4 border-y border-plum/15 text-left transition-colors hover:bg-mint/20 -mx-2 px-2 rounded-[10px]"
    >
      {hasAvatar ? (
        <img
          src={seller.avatarUrl}
          alt={seller.name}
          onError={() => setImgFailed(true)}
          className="w-11 h-11 rounded-full object-cover border border-plum/20 bg-mint shrink-0"
        />
      ) : (
        <span
          aria-hidden="true"
          className="w-11 h-11 rounded-full bg-mint border border-plum/20 text-plum font-sans font-semibold text-base flex items-center justify-center shrink-0"
        >
          {initial}
        </span>
      )}

      <div className="flex-1 min-w-0 space-y-0.5">
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="font-sans text-[15px] font-semibold text-plum truncate">
            {seller.name || 'Campus seller'}
          </span>
          {seller.verified && (
            <BadgeCheck
              className="w-4 h-4 text-plum shrink-0"
              strokeWidth={1.75}
              aria-label="Verified student"
            />
          )}
        </div>

        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[12px] text-plum/70">
          {seller.college && <span className="truncate max-w-[26ch]">{seller.college}</span>}
          {seller.college && <span aria-hidden="true" className="text-plum/35">·</span>}
          {hasRating ? (
            <span className="tabular-nums">
              {seller.rating.toFixed(1)} · {seller.ratingCount} {seller.ratingCount === 1 ? 'review' : 'reviews'}
            </span>
          ) : (
            <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-mint text-plum border border-plum/20 font-mono text-[10px] font-medium uppercase tracking-[0.06em]">
              New seller
            </span>
          )}
        </div>
      </div>

      <ArrowRight
        className="w-4 h-4 text-plum/50 group-hover:text-plum group-hover:translate-x-0.5 transition-all shrink-0"
        strokeWidth={1.75}
      />
    </Link>
  );
}
