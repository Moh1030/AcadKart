import { useEffect, useState } from 'react';
import { BadgeCheck, Edit2, Trash2 } from 'lucide-react';
import {
  fetchMyTestimonial,
  deleteMyTestimonial,
} from '@/features/testimonials/services/testimonials.service';
import { clearTestimonialsCache } from '@/features/testimonials/hooks/useTestimonials';
import TestimonialModal from '@/features/testimonials/components/TestimonialModal';
import { useToast } from '@/hooks/useToast';

export default function MyTestimonialCard({ user }) {
  const { showToast } = useToast();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!user?.id) return;
    let cancelled = false;
    fetchMyTestimonial(user.id)
      .then((doc) => {
        if (!cancelled) setItem(doc);
      })
      .catch(() => {
        if (!cancelled) setItem(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [user?.id]);

  if (loading || !user) return null;

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteMyTestimonial(user.id);
      clearTestimonialsCache();
      setItem(null);
      setConfirmDelete(false);
      showToast('Your review has been deleted.', 'success');
    } catch {
      showToast("Couldn't delete your review — please try again.", 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="card p-6 text-left space-y-4 mt-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <h3 className="font-display text-xl font-bold text-plum">My testimonial</h3>
          {item && (
            <span
              className={`px-2.5 py-0.5 rounded-full font-mono text-[10px] uppercase tracking-[0.08em] ${
                item.status === 'approved'
                  ? 'bg-plum text-cream'
                  : 'bg-mint text-plum border border-plum/30'
              }`}
            >
              {item.status === 'approved' ? 'Live' : 'Pending review'}
            </span>
          )}
        </div>

        {!item && user.verified && (
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="btn-secondary !py-1.5 !px-4 text-body-xs"
          >
            Share your experience
          </button>
        )}
      </div>

      {item ? (
        <div className="space-y-3">
          <p className="text-body-sm text-plum/85 leading-relaxed">{item.text}</p>
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-plum/15">
            <div className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.06em] text-plum/70">
              <span className="px-2 py-0.5 rounded-full border border-plum/50 text-plum">
                {item.role}
              </span>
              <span className="inline-flex items-center gap-1" aria-label={`Rated ${item.rating} out of 5`}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <span
                    key={n}
                    aria-hidden="true"
                    className={`w-2 h-2 rounded-full ${
                      n <= item.rating ? 'bg-plum' : 'border border-plum/25'
                    }`}
                  />
                ))}
              </span>
              {user.verified && <BadgeCheck className="w-3.5 h-3.5 text-plum" strokeWidth={1.75} />}
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setModalOpen(true)}
                className="inline-flex items-center gap-1 text-body-xs font-semibold text-plum hover:underline"
              >
                <Edit2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                Edit
              </button>
              {confirmDelete ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={deleting}
                    onClick={handleDelete}
                    className="px-2.5 py-1 rounded-full bg-plum text-cream text-[11px] font-semibold disabled:opacity-50"
                  >
                    {deleting ? 'Deleting...' : 'Confirm'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="text-[11px] text-plum/70 underline"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="inline-flex items-center gap-1 text-body-xs font-semibold text-plum/75 hover:text-plum"
                >
                  <Trash2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                  Delete
                </button>
              )}
            </div>
          </div>
        </div>
      ) : (
        <p className="text-body-sm text-plum/70">
          {user.verified
            ? "You haven't shared a review yet."
            : 'Verify your college ID to share a student review.'}
        </p>
      )}

      <TestimonialModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        user={user}
        existing={item}
        onSaved={(doc) => setItem(doc)}
        onDeleted={() => setItem(null)}
      />
    </div>
  );
}
