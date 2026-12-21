import { useEffect, useState } from 'react';
import { Check, AlertCircle, Trash2 } from 'lucide-react';
import Modal from '@/components/ui/Modal';
import {
  submitTestimonial,
  updateMyTestimonial,
  deleteMyTestimonial,
} from '@/features/testimonials/services/testimonials.service';
import { clearTestimonialsCache } from '@/features/testimonials/hooks/useTestimonials';
import { useToast } from '@/hooks/useToast';
import { BRAND } from '@/config/brand';

const ROLES = [
  { key: 'bought', label: 'I bought' },
  { key: 'sold', label: 'I sold' },
  { key: 'rented', label: 'I rented' },
];

export default function TestimonialModal({
  open,
  onClose,
  user,
  existing = null,
  onSaved,
  onDeleted,
}) {
  const { showToast } = useToast();
  const isEditing = Boolean(existing);

  const [role, setRole] = useState('bought');
  const [rating, setRating] = useState(5);
  const [text, setText] = useState('');
  const [consent, setConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [submittedPending, setSubmittedPending] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setRole(existing?.role || 'bought');
    setRating(existing?.rating || 5);
    setText(existing?.text || '');
    setConsent(Boolean(existing));
    setConfirmDelete(false);
    setSubmittedPending(false);
    setError('');
  }, [open, existing]);

  const trimmedLength = text.trim().length;
  const isValid = trimmedLength >= 20 && trimmedLength <= 280 && rating >= 1 && rating <= 5 && consent;

  const handleRatingKeyDown = (e, val) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      setRating(Math.min(5, val + 1));
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      setRating(Math.max(1, val - 1));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isValid || !user) return;
    setSubmitting(true);
    setError('');
    try {
      if (isEditing) {
        const patch = await updateMyTestimonial(user.id, { rating, text, role });
        clearTestimonialsCache();
        onSaved?.({ ...existing, ...patch });
        showToast('Updated! Your review will appear after a quick check.', 'success');
      } else {
        const created = await submitTestimonial(user, { rating, text, role });
        clearTestimonialsCache();
        onSaved?.({ id: user.id, ...created, createdAt: Date.now() });
        showToast('Thanks! Your review appears after a quick check.', 'success');
      }
      setSubmittedPending(true);
    } catch {
      setError("Couldn't save your review right now — please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!user || !existing) return;
    setDeleting(true);
    setError('');
    try {
      await deleteMyTestimonial(user.id);
      clearTestimonialsCache();
      onDeleted?.();
      showToast('Your review has been deleted.', 'success');
      onClose();
    } catch {
      setError("Couldn't delete your review — please try again.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEditing ? 'Edit your review' : 'Share your experience'}
    >
      {submittedPending ? (
        <div className="py-4 text-center space-y-4">
          <div className="w-14 h-14 rounded-full bg-mint border border-plum flex items-center justify-center mx-auto">
            <Check className="w-7 h-7 text-plum" strokeWidth={2} />
          </div>
          <div className="space-y-1">
            <h3 className="font-display text-xl font-semibold text-plum">
              Pending review
            </h3>
            <p className="text-body-sm text-plum/75 max-w-sm mx-auto">
              Thanks! Your review appears on the home page after a quick check. You can edit or delete it anytime from your profile.
            </p>
          </div>
          <button type="button" onClick={onClose} className="btn-primary !py-2.5 !px-6">
            Done
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5 text-left">
          {error && (
            <div className="p-3 rounded-[10px] bg-plum text-cream flex items-start gap-2" role="alert">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-cream" strokeWidth={1.75} />
              <p className="text-body-xs font-medium">{error}</p>
            </div>
          )}

          {/* Role segmented control */}
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-plum/70 mb-2">
              How did you use {BRAND.name}?
            </p>
            <div className="grid grid-cols-3 p-1 rounded-full bg-mint/25 border border-plum/25 gap-1">
              {ROLES.map((r) => (
                <button
                  key={r.key}
                  type="button"
                  onClick={() => setRole(r.key)}
                  className={`py-2 text-body-xs font-semibold rounded-full transition-colors ${
                    role === r.key ? 'bg-plum text-cream' : 'text-plum/75 hover:text-plum'
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>

          {/* 5-circle rating radiogroup */}
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-plum/70 mb-2">
              Your rating
            </p>
            <div role="radiogroup" aria-label="Rating out of 5" className="flex items-center gap-2.5">
              {[1, 2, 3, 4, 5].map((val) => {
                const selected = val <= rating;
                return (
                  <button
                    key={val}
                    type="button"
                    role="radio"
                    aria-checked={rating === val}
                    aria-label={`${val} out of 5`}
                    tabIndex={rating === val ? 0 : -1}
                    onClick={() => setRating(val)}
                    onKeyDown={(e) => handleRatingKeyDown(e, val)}
                    className={`w-8 h-8 rounded-full border-[1.5px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-plum ${
                      selected
                        ? 'bg-plum border-plum'
                        : 'bg-transparent border-plum/30 hover:border-plum'
                    }`}
                  />
                );
              })}
              <span className="font-mono text-xs text-plum/70 ml-1 tabular-nums">
                {rating} / 5
              </span>
            </div>
          </div>

          {/* Review textarea */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="testimonial-text" className="font-mono text-[11px] uppercase tracking-[0.1em] text-plum/70">
                Your experience
              </label>
              <span className="font-mono text-[11px] text-plum/60 tabular-nums">
                {trimmedLength} / 280
              </span>
            </div>
            <textarea
              id="testimonial-text"
              rows={4}
              maxLength={280}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Share a quick note about buying, selling, or renting on campus (min 20 characters)..."
              className="input-base resize-none"
            />
            {isEditing && (
              <p className="text-[11px] text-plum/65 mt-1">
                Editing resets your review to pending until it is checked again.
              </p>
            )}
          </div>

          {/* Required public consent */}
          <label className="flex items-start gap-2.5 cursor-pointer text-body-xs text-plum/80 leading-relaxed">
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              className="mt-0.5 w-4 h-4 accent-plum shrink-0"
            />
            <span>
              I agree that my name, college and this review may be shown publicly on {BRAND.name}. I can edit or delete it anytime.
            </span>
          </label>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-plum/15">
            {isEditing ? (
              confirmDelete ? (
                <div className="flex items-center gap-2">
                  <span className="text-body-xs text-plum font-semibold">Delete review?</span>
                  <button
                    type="button"
                    disabled={deleting}
                    onClick={handleDelete}
                    className="px-3 py-1.5 rounded-full bg-plum text-cream text-body-xs font-semibold disabled:opacity-50"
                  >
                    {deleting ? 'Deleting...' : 'Confirm'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="text-body-xs text-plum/70 underline underline-offset-4"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="inline-flex items-center gap-1.5 text-body-xs font-semibold text-plum/75 hover:text-plum underline underline-offset-4"
                >
                  <Trash2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                  Delete review
                </button>
              )
            ) : (
              <span />
            )}

            <button
              type="submit"
              disabled={!isValid || submitting}
              className="btn-primary !py-2.5 !px-6 disabled:opacity-50"
            >
              {submitting ? 'Saving...' : isEditing ? 'Update review' : 'Submit review'}
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
}
