import { Pencil, RotateCcw, CheckCircle2, Trash2, Eye } from 'lucide-react';

/**
 * Quiet bordered owner management panel with hairline rows.
 */
export default function OwnerActionsPanel({
  listing,
  isSold,
  markingSold,
  onEdit,
  onMarkActive,
  onMarkSold,
  onDeleteClick,
}) {
  const isRent = listing?.listingType === 'rent';
  const statusLabel = isSold
    ? isRent ? 'Relist for rent' : 'Relist as available'
    : isRent ? 'Mark as rented out' : 'Mark as sold';

  return (
    <div className="rounded-[14px] border border-plum/25 overflow-hidden text-left my-4">
      <div className="px-4 py-3 bg-mint/20 border-b border-plum/15 flex items-center justify-between gap-3">
        <span className="font-mono text-[12px] uppercase tracking-[0.12em] text-plum/75">
          Manage your listing
        </span>
        <span className="inline-flex items-center gap-1.5 font-mono text-[12px] text-plum/70 tabular-nums">
          <Eye className="w-3.5 h-3.5" strokeWidth={1.75} />
          {listing?.views || 0} views
        </span>
      </div>

      <div className="divide-y divide-plum/15">
        <button
          type="button"
          onClick={onEdit}
          className="w-full px-4 py-3.5 flex items-center gap-3 font-sans text-sm font-medium text-plum hover:bg-mint/25 transition-colors text-left cursor-pointer"
        >
          <Pencil className="w-4 h-4 shrink-0" strokeWidth={1.75} />
          <span>Edit listing</span>
        </button>

        <button
          type="button"
          onClick={isSold ? onMarkActive : onMarkSold}
          disabled={markingSold}
          className="w-full px-4 py-3.5 flex items-center gap-3 font-sans text-sm font-medium text-plum hover:bg-mint/25 transition-colors text-left disabled:opacity-50 cursor-pointer"
        >
          {isSold ? (
            <RotateCcw className="w-4 h-4 shrink-0" strokeWidth={1.75} />
          ) : (
            <CheckCircle2 className="w-4 h-4 shrink-0" strokeWidth={1.75} />
          )}
          <span>{markingSold ? 'Updating...' : statusLabel}</span>
        </button>

        <button
          type="button"
          onClick={onDeleteClick}
          className="w-full px-4 py-3.5 flex items-center gap-3 font-sans text-sm font-medium text-plum hover:bg-plum hover:text-cream transition-colors text-left cursor-pointer"
        >
          <Trash2 className="w-4 h-4 shrink-0" strokeWidth={1.75} />
          <span>Delete listing</span>
        </button>
      </div>
    </div>
  );
}
