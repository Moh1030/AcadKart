import { useEffect, useState } from 'react';
import { GraduationCap, X } from 'lucide-react';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import { cleanCollegeName } from '@/utils/colleges';
import CollegeAreaPicker from '@/features/auth/components/CollegeAreaPicker';
import PremiumButton from '@/components/ui/PremiumButton';

const DISMISS_PREFIX = 'ak_area_prompt_dismissed_';

function isDismissed(uid) {
  if (!uid) return true;
  try {
    return sessionStorage.getItem(`${DISMISS_PREFIX}${uid}`) === '1';
  } catch {
    return false;
  }
}

function setDismissed(uid) {
  if (!uid) return;
  try {
    sessionStorage.setItem(`${DISMISS_PREFIX}${uid}`, '1');
  } catch {
    // ignore storage errors
  }
}

/**
 * One-time, skippable prompt for Google sign-up users and existing users
 * who don't yet have collegeState + collegeCity on their public profile.
 * Can also be opened explicitly via: window.dispatchEvent(new CustomEvent('ak-open-area-prompt'))
 */
export default function CollegeAreaPrompt() {
  const { user, loading, updateProfile } = useAuth();
  const { showToast } = useToast();

  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    collegeState: '',
    collegeCity: '',
    college: '',
  });

  const needsArea =
    Boolean(user) &&
    !loading &&
    !user.profileIncomplete &&
    (!user.college || !user.collegeState || !user.collegeCity);

  // Auto-open once per session when signed-in user lacks college area
  useEffect(() => {
    if (!needsArea || isDismissed(user?.id)) return;
    setForm({
      collegeState: user.collegeState || '',
      collegeCity: user.collegeCity || '',
      college: user.college || '',
    });
    setOpen(true);
  }, [needsArea, user?.id, user?.college, user?.collegeState, user?.collegeCity]);

  // Allow any screen (e.g. PostAd inline link) to re-open the prompt
  useEffect(() => {
    const onOpen = () => {
      if (!user) return;
      setForm({
        collegeState: user.collegeState || '',
        collegeCity: user.collegeCity || '',
        college: user.college || '',
      });
      setOpen(true);
    };
    window.addEventListener('ak-open-area-prompt', onOpen);
    return () => window.removeEventListener('ak-open-area-prompt', onOpen);
  }, [user]);

  if (!open || !user) return null;

  const canSave = Boolean(
    form.collegeState.trim() && form.collegeCity.trim() && form.college.trim()
  );

  const handleSkip = () => {
    setDismissed(user.id);
    setOpen(false);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!canSave) return;
    setSaving(true);
    try {
      await updateProfile({
        collegeState: form.collegeState.trim(),
        collegeCity: form.collegeCity.trim(),
        college: cleanCollegeName(form.college),
      });
      setDismissed(user.id);
      setOpen(false);
      showToast('College and area saved!', 'success');
    } catch {
      showToast("Couldn't save your college right now. Please try again.", 'error');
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
        className="relative z-10 w-full max-w-md surface-floating p-6 space-y-5 text-left"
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

        <CollegeAreaPicker
          stateValue={form.collegeState}
          cityValue={form.collegeCity}
          collegeValue={form.college}
          onChange={setForm}
        />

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
