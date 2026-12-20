import { useState, useEffect } from 'react';
import { AlertTriangle, Tag } from 'lucide-react';
import Modal from '@/components/ui/Modal';
import { formatPrice } from '@/utils/format';

export default function MakeOfferModal({
  isOpen,
  onClose,
  listingTitle,
  listingPrice,
  onSubmit,
  submitting = false,
}) {
  const [amount, setAmount] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setAmount('');
      setError('');
    }
  }, [isOpen]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const num = Number(amount);
    if (!Number.isFinite(num) || num <= 0) {
      setError('Enter a valid amount greater than ₹0.');
      return;
    }
    if (typeof listingPrice === 'number' && listingPrice > 0 && num >= listingPrice) {
      setError(`Offer must be below the asking price (${formatPrice(listingPrice)}).`);
      return;
    }
    setError('');
    await onSubmit(Math.round(num));
  };

  return (
    <Modal open={isOpen} onClose={onClose} title="Make an offer" maxWidth="max-w-md">
      <form onSubmit={handleSubmit} className="space-y-4 text-left">
        <div className="p-3 rounded-[10px] border-[1.5px] border-dashed border-plum/35 bg-mint/20">
          <p className="font-mono text-[10px] uppercase tracking-wider text-plum/65">Listing</p>
          <p className="font-display font-bold text-body-sm text-plum truncate">{listingTitle}</p>
          {typeof listingPrice === 'number' && listingPrice > 0 && (
            <p className="font-mono text-xs text-plum/75 mt-1">
              Asking price: <span className="font-medium text-plum">{formatPrice(listingPrice)}</span>
            </p>
          )}
        </div>

        <div>
          <label htmlFor="offer-amount" className="font-mono text-xs uppercase tracking-wider text-plum block mb-1.5">
            Your offer (₹)
          </label>
          <div className="relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-mono text-plum/60">₹</span>
            <input
              id="offer-amount"
              type="number"
              min="1"
              max={typeof listingPrice === 'number' && listingPrice > 1 ? listingPrice - 1 : undefined}
              step="1"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="e.g. 450"
              className="input-base pl-8 font-mono"
              autoFocus
            />
          </div>
        </div>

        {error && (
          <div className="banner-error" role="alert">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={2} />
            <span>Couldn&apos;t send offer — {error}</span>
          </div>
        )}

        <div className="flex gap-3 pt-1">
          <button type="button" onClick={onClose} className="btn-secondary flex-1" disabled={submitting}>
            Cancel
          </button>
          <button type="submit" className="btn-primary flex-1" disabled={submitting}>
            <Tag className="w-4 h-4" strokeWidth={1.75} />
            {submitting ? 'Sending...' : 'Send Offer'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
