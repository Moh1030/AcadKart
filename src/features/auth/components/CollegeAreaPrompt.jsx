import { useEffect, useState } from 'react';
import { GraduationCap, X, AlertTriangle } from 'lucide-react';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import { cleanCollegeName } from '@/utils/colleges';
import CollegePicker from '@/components/ui/CollegePicker';
import PremiumButton from '@/components/ui/PremiumButton';

const SKIP_PREFIX = 'ak_area_prompt_skipped_';

function isSkipped(uid) {
  if (!uid) return true;
  try {
    return localStorage.getItem(`${SKIP_PREFIX}${uid}`) === '1';
  } catch {
    return false;
  }
}

function setSkipped(uid) {
  if (!uid) return;
  try {
    localStorage.setItem(`${SKIP_PREFIX}${uid}`, '1');
  } catch {
    // ignore storage errors
  }
}

/**
 * One-time, skippable "Confirm your college" modal for Google sign-up users and
 * existing users who don't yet have collegeState + collegeCity on their public profile.
 * Can also be opened explicitly via: window.dispatchEvent(new CustomEvent('ak-open-area-prompt'))
 */
export default function CollegeAreaPrompt() {
  const { user, loading, updateProfile } = useAuth();
  const { showToast } = useToast();

  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    state: '',
    city: '',
    college: '',
  });

  const needsArea =
    Boolean(user) &&
    !loading &&
    !user.profileIncomplete &&
    (!user.college || !user.collegeState || !user.collegeCity);

  // Auto-open once per user (remembers skip in localStorage) when profile lacks college area
  useEffect(() => {
    if (!needsArea || isSkipped(user?.id)) return;
    setForm({
      state: user.collegeState || '',
      city: user.collegeCity || '',
      college: user.college || '',
    });
    setError('');
    setOpen(true);
  }, [needsArea, user?.id, user?.college, user?.collegeState, user?.collegeCity]);

  // Allow any screen (e.g. PostAd inline link, Home chip prompt) to re-open the modal
  useEffect(() => {
    const onOpen = () => {
      if (!user) return;
      setForm({
        state: user.collegeState || '',
        city: user.collegeCity || '',
        college: user.college || '',
      });
      setError('');
      setOpen(true);
    };
    window.addEventListener('ak-open-area-prompt', onOpen);
    return () => window.removeEventListener('ak-open-area-prompt', onOpen);
  }, [user]);

  if (!open || !user) return null;

  const canSave = Boolean(form.state.trim() && form.city.trim() && form.college.trim());

  const handleSkip = () => {
    setSkipped(user.id);
    setError('');
    setOpen(false);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!canSave) return;
    setSaving(true);
    setError('');
    try {
      await updateProfile({
        college: cleanCollegeName(form.college),
        collegeState: form.state.trim(),
        collegeCity: form.city.trim(),
      });
      setSkipped(user.id);
      setOpen(false);
      showToast('College and area saved!', 'success');
    } catch {
      setError("Couldn't save your college right now. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="college-area-prompt-title"
      className="fixed inset-0 z-[var(--z-modal)] flex items-center justify-center p-4"
    >
      <div className="absolute inset-0 bg-plum/40" onClick={handleSkip} />
      <form
        onSubmit={handleSave}
        className="relative z-10 w-full max-w-md surface-floating overflow-visible p-6 space-y-5 text-left"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="w-10 h-10 rounded-full bg-mint border border-plum/25 flex items-center justify-center shrink-0">
              <GraduationCap className="w-5 h-5 text-plum" strokeWidth={1.75} />
            </span>
            <div>
              <h2
                id="college-area-prompt-title"
                className="font-display text-xl font-semibold text-plum leading-snug"
              >
                Confirm your college
              </h2>
              <p className="text-body-xs text-plum/80 mt-0.5 leading-relaxed">
                This lets you see listings from students at colleges near you.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleSkip}
            aria-label="Skip for now"
            className="btn-icon !w-8 !h-8 shrink-0"
          >
            <X className="w-4 h-4" strokeWidth={1.75} />
          </button>
        </div>

        <CollegePicker
          value={form}
          onChange={setForm}
          disabled={saving}
        />

        {error && (
          <div className="banner-error" role="alert">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.75} />
            <span>{error}</span>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={handleSkip}
            disabled={saving}
            className="btn-ghost text-body-sm"
          >
            Skip for now
          </button>
          <PremiumButton
            type="submit"
            size="sm"
            showArrow={false}
            disabled={!canSave || saving}
          >
            {saving ? 'Saving...' : 'Save college'}
          </PremiumButton>
        </div>
      </form>
    </div>
  );
}
