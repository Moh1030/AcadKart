import { useState, useEffect, useRef } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import {
  BadgeCheck,
  Clock,
  UploadCloud,
  CreditCard,
  Check,
  X,
  ShieldAlert,
  RefreshCw,
  Mail,
  LogOut,
} from 'lucide-react';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { PageHeader } from '@/components/layout/Breadcrumbs';
import { useToast } from '@/hooks/useToast';
import {
  sendVerificationEmail,
  checkEmailVerified,
  submitCollegeId,
  subscribeToVerificationRequest,
  collectVerificationDiagnostics,
} from '@/features/auth/services/verification.service';
import { requestEmailOtp, verifyEmailOtp } from '@/features/auth/services/otp.service';
import { KineticOtpInput } from '@/components/ui/KineticOtpInput';
import BrandedLoader from '@/components/ui/BrandedLoader';
import { BrandTile, BrandWordmark } from '@/components/layout/Header/Logo';
import { BRAND } from '@/config/brand';

const OTP_SESSION_KEY = 'ak_otp_state';

function readOtpSession() {
  try {
    const raw = sessionStorage.getItem(OTP_SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeOtpSession(data) {
  try {
    sessionStorage.setItem(OTP_SESSION_KEY, JSON.stringify(data));
  } catch {
    // ignore storage errors
  }
}

function clearOtpSession() {
  try {
    sessionStorage.removeItem(OTP_SESSION_KEY);
  } catch {
    // ignore storage errors
  }
}

function maskLocalEmail(email) {
  if (!email || !email.includes('@')) return 'your email';
  const [local, domain] = email.split('@');
  return `${local.slice(0, 1)}***@${domain}`;
}

function VerifyTopBar({ onSignOut }) {
  return (
    <header className="sticky top-0 z-[var(--z-header)] bg-cream border-b border-plum/15">
      <div className="page-container h-[60px] lg:h-[72px] flex items-center justify-between gap-4">
        <Link to="/" className="inline-flex items-center gap-2 shrink-0">
          <BrandTile size="sm" />
          <BrandWordmark />
        </Link>
        <button
          type="button"
          onClick={onSignOut}
          className="inline-flex items-center gap-1.5 text-body-sm font-semibold text-plum hover:underline underline-offset-4"
        >
          <LogOut className="w-4 h-4" strokeWidth={1.75} />
          Sign out
        </button>
      </div>
    </header>
  );
}

export default function CollegeVerification() {
  const { user, loading, authError, retryAuth, refreshUser, signOut } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [status, setStatus] = useState(user?.verified ? 'verified' : 'idle');
  const [collegeId, setCollegeId] = useState('');
  const [submittedCollegeId, setSubmittedCollegeId] = useState('');
  const [wasRejected, setWasRejected] = useState(false);
  const [submitError, setSubmitError] = useState(null); // { message, showRefresh }
  const [devDiagnostics, setDevDiagnostics] = useState(null);
  const [refreshingSession, setRefreshingSession] = useState(false);

  // Email verification state (OTP default + link fallback)
  const [useLinkFallback, setUseLinkFallback] = useState(false);
  const [linkSent, setLinkSent] = useState(false);
  const [sendingLink, setSendingLink] = useState(false);
  const [maskedEmail, setMaskedEmail] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpSendError, setOtpSendError] = useState('');
  const [sendingOtp, setSendingOtp] = useState(false);
  const otpAutoSentRef = useRef(false);
  const [emailMsg, setEmailMsg] = useState('');
  const [resendCooldown, setResendCooldown] = useState(0);
  const [checking, setChecking] = useState(false);

  // College ID file upload
  const [idFile, setIdFile] = useState(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (resendCooldown > 0) {
      const timer = setInterval(() => setResendCooldown((prev) => prev - 1), 1000);
      return () => clearInterval(timer);
    }
  }, [resendCooldown]);

  useEffect(() => {
    if (!user || user.profileIncomplete) return;
    const unsubscribe = subscribeToVerificationRequest(user.id, (req) => {
      if (user.verified) {
        setStatus('verified');
        setWasRejected(false);
      } else if (req?.status === 'approved') {
        setWasRejected(false);
        refreshUser();
      } else if (req?.status === 'pending') {
        setWasRejected(false);
        setSubmittedCollegeId(req.collegeId || '');
        setStatus('pending');
      } else if (req?.status === 'rejected') {
        setWasRejected(true);
        if (req.collegeId) {
          setCollegeId((prev) => prev || req.collegeId);
        }
        setStatus((prev) => (prev === 'uploading' ? prev : 'idle'));
      } else {
        setWasRejected(false);
        setStatus((prev) => (prev === 'uploading' ? prev : 'idle'));
      }
    });
    return () => unsubscribe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, user?.verified, user?.profileIncomplete]);

  useEffect(() => {
    if (!user || user.emailVerified || useLinkFallback || otpAutoSentRef.current) return;
    otpAutoSentRef.current = true;

    const saved = readOtpSession();
    const matchesUser = saved && (saved.uid === user.id || saved.email === user.email);
    if (matchesUser && saved.maskedEmail) {
      setMaskedEmail(saved.maskedEmail);
      setOtpSent(true);
      const remaining = Math.max(0, Math.ceil(((saved.cooldownUntil || 0) - Date.now()) / 1000));
      if (remaining > 0) setResendCooldown(remaining);
      return;
    }

    setMaskedEmail(maskLocalEmail(user.email));
    handleSendOtp(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, user?.emailVerified, useLinkFallback]);

  const handleSignOutRedirect = async () => {
    await signOut();
    navigate('/login?redirectTo=%2Fverify');
  };

  const handleSendOtp = async (silent = false) => {
    if (!user) return;
    setSendingOtp(true);
    setOtpSendError('');
    try {
      const res = await requestEmailOtp();
      if (res?.alreadyVerified) {
        clearOtpSession();
        await refreshUser();
        return;
      }
      const nextMasked = res?.maskedEmail || maskLocalEmail(user.email);
      const nextCooldown = res?.cooldownSec || 60;
      setMaskedEmail(nextMasked);
      setOtpSent(true);
      setResendCooldown(nextCooldown);
      writeOtpSession({
        uid: user.id,
        email: user.email,
        maskedEmail: nextMasked,
        cooldownUntil: Date.now() + nextCooldown * 1000,
      });
      if (!silent) showToast('New 6-digit code sent to your email.', 'success');
    } catch (err) {
      setOtpSent(false);
      if (err?.code === 'otp/api-unavailable' || err?.code === 'otp/invalid-response') {
        clearOtpSession();
        if (import.meta.env.DEV) {
          console.warn(
            '[otp] /api/otp/send is not served by Vite dev server. Run `npx vercel dev` with Brevo/Firebase Admin env vars, or set VITE_API_BASE in .env.'
          );
        }
      }
      if (err?.status === 429 && typeof err.retryAfterSec === 'number') {
        setResendCooldown(err.retryAfterSec);
        writeOtpSession({
          uid: user.id,
          email: user.email,
          maskedEmail: maskedEmail || maskLocalEmail(user.email),
          cooldownUntil: Date.now() + err.retryAfterSec * 1000,
        });
      }
      const msg =
        err?.status === 401
          ? 'Please sign in again'
          : err?.status === 429 && err?.retryAfterSec
            ? `Please wait ${err.retryAfterSec}s before requesting another code.`
            : err?.message || "Couldn't reach the server. Try again.";
      setOtpSendError(msg);
      if (!silent) showToast(msg, 'error');
    } finally {
      setSendingOtp(false);
    }
  };

  const handleCheckVerified = async () => {
    setChecking(true);
    setEmailMsg('');
    try {
      const verified = await checkEmailVerified();
      if (verified) {
        await refreshUser();
        showToast('Email verified successfully!', 'success');
      } else {
        setEmailMsg('Not verified yet. Check your inbox and Spam folder.');
      }
    } catch (e) {
      console.error(e);
      setEmailMsg('Verification check failed. Please try again.');
    } finally {
      setChecking(false);
    }
  };

  const handleResendLink = async () => {
    setSendingLink(true);
    setEmailMsg('');
    try {
      await sendVerificationEmail();
      setLinkSent(true);
      setResendCooldown(60);
      showToast('Verification link sent to your email!', 'success');
    } catch (e) {
      console.error('[verification] sendVerificationEmail failed:', { code: e?.code, message: e?.message });
      setLinkSent(false);
      setEmailMsg(
        e?.code === 'auth/too-many-requests'
          ? 'Too many emails sent. Please wait a few minutes and try again.'
          : 'Failed to send verification link. Please try again.'
      );
      showToast('Failed to send link. Please try again.', 'error');
    } finally {
      setSendingLink(false);
    }
  };

  const handleSwitchToLink = async () => {
    setUseLinkFallback(true);
    setEmailMsg('');
    if (!linkSent && resendCooldown === 0) {
      await handleResendLink();
    }
  };

  const handleRefreshSession = async () => {
    setRefreshingSession(true);
    try {
      await refreshUser();
      setSubmitError(null);
      setDevDiagnostics(null);
      showToast('Session refreshed. Please try submitting again.', 'success');
    } catch (err) {
      console.error('[verification] refreshUser failed:', { code: err?.code, message: err?.message });
      setSubmitError({
        message: "Couldn't refresh your session. Please sign out and sign in again.",
        showRefresh: true,
      });
    } finally {
      setRefreshingSession(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmedId = collegeId.trim();
    if (!trimmedId || !idFile) {
      setSubmitError({ message: 'Please enter your college ID and upload a photo.', showRefresh: false });
      return;
    }
    if (trimmedId.length > 40) {
      setSubmitError({ message: 'College ID must be 40 characters or fewer.', showRefresh: false });
      return;
    }
    setSubmitError(null);
    setDevDiagnostics(null);
    setStatus('uploading');
    try {
      await submitCollegeId(user.id, trimmedId, idFile);
      setSubmittedCollegeId(trimmedId);
      setWasRejected(false);
      showToast('College ID submitted for verification!', 'success');
      setStatus('pending');
    } catch (err) {
      console.error('[verification] handleSubmit error:', {
        failedOperation: err?.failedOperation,
        code: err?.code,
        message: err?.message,
      });

      if (err?.code === 'auth/token-email-unverified') {
        setOtpSendError('Please verify your email again.');
        setStatus('idle');
        await refreshUser().catch(() => {});
        return;
      }

      if (err?.code === 'verification/already-approved') {
        await refreshUser().catch(() => {});
        showToast('You are already verified', 'success');
        setStatus('verified');
        return;
      }

      if (err?.code === 'verification/already-pending') {
        showToast('Your verification is already under review', 'info');
        setStatus('pending');
        return;
      }

      if (import.meta.env.DEV) {
        collectVerificationDiagnostics(err?.failedOperation || 'unknown', err?.code || null)
          .then((snap) => setDevDiagnostics(snap))
          .catch(() => {});
      }

      const isPermDenied = err?.code === 'permission-denied';
      const safeMessage = isPermDenied
        ? "We couldn't submit your request. Refresh your session and try again."
        : err?.message && !/missing or insufficient permissions/i.test(err.message)
          ? err.message
          : "We couldn't submit your request. Please try again.";

      // Show error ONCE (inline banner only — no duplicate toast)
      setSubmitError({ message: safeMessage, showRefresh: isPermDenied });
      setStatus('idle');
    }
  };

  if (loading) {
    return <BrandedLoader label="Loading verification..." fullScreen />;
  }

  if (!user) {
    return <Navigate to="/login?redirectTo=%2Fverify" replace />;
  }

  // Calm recovery screen if profile doc failed to load
  if (authError || user.profileIncomplete) {
    return (
      <div className="min-h-screen bg-cream flex flex-col">
        <VerifyTopBar onSignOut={handleSignOutRedirect} />
        <main className="page-container flex-1 flex items-center justify-center py-12">
          <div className="w-full mx-auto p-6 sm:p-8 rounded-[14px] bg-plum text-cream space-y-5 text-left" style={{ maxWidth: 'clamp(22rem, 42vw, 34rem)' }} role="alert">
            <div className="flex items-start gap-3">
              <ShieldAlert className="w-6 h-6 text-cream shrink-0 mt-0.5" strokeWidth={1.75} />
              <div className="space-y-1">
                <h1 className="font-display text-2xl font-semibold text-cream">
                  We couldn&apos;t load your profile.
                </h1>
                <p className="text-body-sm text-cream/80 leading-relaxed">
                  Please check your connection and try again, or sign out and sign back in.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={retryAuth}
                className="px-5 py-2.5 rounded-full bg-mint text-plum font-semibold text-body-sm hover:opacity-90 transition-opacity"
              >
                Try again
              </button>
              <button
                type="button"
                onClick={handleSignOutRedirect}
                className="px-5 py-2.5 rounded-full border border-cream/50 text-cream font-semibold text-body-sm hover:bg-cream/10 transition-colors"
              >
                Sign out
              </button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  // Render Email Verification Screen (6-digit OTP default + link fallback)
  if (!user.emailVerified) {
    return (
      <div className="min-h-screen bg-cream flex flex-col">
        <VerifyTopBar onSignOut={handleSignOutRedirect} />
        <main className="page-container flex-1 py-10 sm:py-14">
          <div className="mx-auto" style={{ maxWidth: 'min(100%, 28rem)' }}>
            <div className="text-center mb-8">
              <div className="w-16 h-16 rounded-full bg-mint/30 border border-plum/40 flex items-center justify-center mx-auto mb-4">
                <Mail className="w-7 h-7 text-plum" strokeWidth={1.75} />
              </div>
              <h1 className="font-display text-3xl font-bold text-plum mb-1.5">Verify your email</h1>
              <p className="text-body-sm text-plum/80">
                {useLinkFallback
                  ? linkSent
                    ? `We sent a verification link to ${user.email}. Click it, then press the button below.`
                    : sendingLink
                      ? `Sending a verification link to ${user.email}...`
                      : `Send a verification link to ${user.email}, click it, then press the button below.`
                  : otpSent
                    ? `We sent a 6-digit code to ${maskedEmail || maskLocalEmail(user.email)}`
                    : sendingOtp
                      ? `Sending a 6-digit code to ${maskedEmail || maskLocalEmail(user.email)}...`
                      : `Enter the 6-digit code for ${maskedEmail || maskLocalEmail(user.email)}`}
              </p>
            </div>

            <div className="card p-6 sm:p-8 border border-plum/20 rounded-[14px] space-y-6">
              {!useLinkFallback ? (
                <>
                  {otpSendError && (
                    <div className="p-3.5 rounded-[10px] bg-plum text-cream text-left flex items-start gap-2.5" role="alert">
                      <ShieldAlert className="w-4 h-4 text-cream shrink-0 mt-0.5" strokeWidth={1.75} />
                      <p className="text-body-xs font-medium leading-relaxed">{otpSendError}</p>
                    </div>
                  )}

                  <KineticOtpInput
                    length={6}
                    onVerify={verifyEmailOtp}
                    onSuccess={async () => {
                      clearOtpSession();
                      await refreshUser();
                      showToast('Email verified successfully!', 'success');
                    }}
                    autoResetDelay={0}
                    hintText="Check your inbox and spam folder"
                    autoFocus
                    label="Email verification code"
                  />

                  <div className="text-center pt-3 border-t border-plum/15 space-y-3">
                    <div>
                      {resendCooldown > 0 ? (
                        <span className="font-mono text-xs text-plum/60 tabular-nums">
                          Resend code in {resendCooldown}s
                        </span>
                      ) : (
                        <button
                          type="button"
                          disabled={sendingOtp}
                          onClick={() => handleSendOtp(false)}
                          className="text-body-sm text-plum font-semibold hover:underline disabled:opacity-50"
                        >
                          {sendingOtp ? 'Sending...' : 'Resend code'}
                        </button>
                      )}
                    </div>

                    <div>
                      <button
                        type="button"
                        onClick={handleSwitchToLink}
                        className="btn-link text-xs"
                      >
                        Use a verification link instead
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  {emailMsg && (
                    <div className="p-3.5 rounded-[10px] bg-plum text-cream flex items-start gap-2.5 text-left" role="alert">
                      <ShieldAlert className="w-4 h-4 text-cream shrink-0 mt-0.5" strokeWidth={1.75} />
                      <p className="text-body-xs font-medium">{emailMsg}</p>
                    </div>
                  )}

                  <button
                    type="button"
                    disabled={checking}
                    onClick={handleCheckVerified}
                    className="btn-primary w-full py-3 disabled:opacity-50"
                  >
                    {checking ? 'Checking...' : 'I have verified'}
                  </button>

                  <div className="text-center pt-3 border-t border-plum/15 space-y-3">
                    <div>
                      {resendCooldown > 0 ? (
                        <span className="font-mono text-xs text-plum/60 tabular-nums">
                          Resend link in {resendCooldown}s
                        </span>
                      ) : (
                        <button
                          type="button"
                          disabled={sendingLink}
                          onClick={handleResendLink}
                          className="text-body-sm text-plum font-semibold hover:underline disabled:opacity-50"
                        >
                          {sendingLink ? 'Sending...' : linkSent ? 'Resend link' : 'Send verification link'}
                        </button>
                      )}
                    </div>

                    <div>
                      <button
                        type="button"
                        onClick={() => setUseLinkFallback(false)}
                        className="btn-link text-xs"
                      >
                        Back to 6-digit code
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>

            <div className="text-center mt-5">
              <button
                type="button"
                onClick={handleSignOutRedirect}
                className="text-body-xs text-plum/70 hover:text-plum font-medium underline underline-offset-4"
              >
                Wrong account? Sign out
              </button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  // Once email is verified, present centered College ID Verification
  return (
    <div className="min-h-screen bg-cream flex flex-col">
      <VerifyTopBar onSignOut={handleSignOutRedirect} />
      <main className="page-container flex-1 py-8 sm:py-12">
        <div className="mx-auto" style={{ maxWidth: 'clamp(34rem, 52vw, 64rem)' }}>
          <PageHeader
            title="College Verification"
            subtitle="Verify your student status to post ads and chat with sellers"
          />

          {status === 'verified' && (
            <div className="card p-8 text-center border border-plum/20 rounded-[14px]">
              <div className="w-16 h-16 rounded-full bg-mint border border-plum flex items-center justify-center mx-auto mb-4">
                <BadgeCheck className="w-8 h-8 text-plum" strokeWidth={1.75} />
              </div>
              <h2 className="font-display text-3xl font-bold text-plum mb-2">You&apos;re verified!</h2>
              <p className="text-body-sm text-plum/70 mb-6">
                Your college ID has been verified. You can now post ads and chat with other students.
              </p>
              <div className="flex flex-wrap gap-3 justify-center">
                <Link to="/sell" className="btn-primary py-2.5 px-6">Post an Ad</Link>
                <Link to="/" className="btn-secondary py-2.5 px-6">Go to Home</Link>
              </div>
            </div>
          )}

          {status === 'pending' && (
            <div className="card p-8 text-center border border-plum/20 rounded-[14px]">
              <div className="w-16 h-16 rounded-full bg-mint/40 border border-plum/40 flex items-center justify-center mx-auto mb-4">
                <Clock className="w-8 h-8 text-plum" strokeWidth={1.75} />
              </div>
              <h2 className="font-display text-3xl font-bold text-plum mb-2">Verification in progress</h2>
              <p className="text-body-sm text-plum/70 mb-2">
                Your college ID is being reviewed. This usually takes 1-2 business days.
              </p>
              <p className="text-body-xs text-plum/50 mb-6">
                We&apos;ll notify you once your account is verified.
              </p>
              <div className="card p-4 bg-plum/5 border border-plum/20 rounded-xl text-left mb-4">
                <div className="flex items-center gap-2 mb-2">
                  <CreditCard className="w-5 h-5 text-plum/70" strokeWidth={1.75} />
                  <span className="text-body-sm font-bold text-plum">Submitted ID: {submittedCollegeId || collegeId}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="badge bg-mint/40 text-plum">Pending Review</span>
                </div>
              </div>
            </div>
          )}

          {(status === 'idle' || status === 'uploading') && (
            <>
              {wasRejected && (
                <div className="p-4 mb-5 rounded-[14px] bg-plum text-cream border border-plum text-left" role="alert">
                  <div className="flex items-start gap-3">
                    <ShieldAlert className="w-5 h-5 text-cream shrink-0 mt-0.5" strokeWidth={1.75} />
                    <p className="text-body-sm font-medium leading-relaxed">
                      Your last submission was rejected. Please upload a clearer photo.
                    </p>
                  </div>
                </div>
              )}

              {submitError && (
                <div className="mb-5 space-y-2">
                  <div className="p-4 rounded-[14px] bg-plum text-cream border border-plum text-left space-y-2.5" role="alert">
                    <div className="flex items-start gap-3">
                      <ShieldAlert className="w-5 h-5 text-cream shrink-0 mt-0.5" strokeWidth={1.75} />
                      <div className="space-y-1">
                        <p className="text-body-sm font-semibold leading-snug">{submitError.message}</p>
                        {submitError.showRefresh && (
                          <p className="text-body-xs text-cream/80 leading-relaxed">
                            If this keeps happening, sign out and sign in again.
                          </p>
                        )}
                      </div>
                    </div>
                    {submitError.showRefresh && (
                      <div className="flex flex-wrap items-center gap-4 pl-8">
                        <button
                          type="button"
                          onClick={handleRefreshSession}
                          disabled={refreshingSession}
                          className="inline-flex items-center gap-1.5 text-body-xs font-semibold text-cream underline underline-offset-4 hover:text-mint disabled:opacity-60"
                        >
                          <RefreshCw className={`w-3.5 h-3.5 ${refreshingSession ? 'animate-spin' : ''}`} strokeWidth={1.75} />
                          {refreshingSession ? 'Refreshing session...' : 'Refresh session'}
                        </button>
                        <button
                          type="button"
                          onClick={handleSignOutRedirect}
                          className="inline-flex items-center gap-1.5 text-body-xs font-semibold text-cream underline underline-offset-4 hover:text-mint"
                        >
                          <LogOut className="w-3.5 h-3.5" strokeWidth={1.75} />
                          Sign out and sign in again
                        </button>
                      </div>
                    )}
                  </div>

                  {import.meta.env.DEV && devDiagnostics && (
                    <details className="rounded-[10px] border border-plum/25 bg-mint/20 p-3 text-left">
                      <summary className="cursor-pointer font-mono text-xs text-plum font-semibold">
                        DEV verification diagnostics
                      </summary>
                      <pre className="mt-2 font-mono text-[0.75rem] text-plum whitespace-pre-wrap break-all leading-relaxed">
                        {JSON.stringify(devDiagnostics, null, 2)}
                      </pre>
                    </details>
                  )}
                </div>
              )}

              <div className="card p-4 mb-5 bg-mint/30 border border-plum/30 rounded-[14px]">
                <div className="flex items-start gap-3">
                  <BadgeCheck className="w-5 h-5 text-plum shrink-0 mt-0.5" strokeWidth={1.75} />
                  <div className="text-left">
                    <p className="text-body-sm font-bold text-plum">Why verify?</p>
                    <p className="text-body-xs text-plum/70 mt-0.5 leading-relaxed">
                      Verification builds trust on {BRAND.name}. Verified sellers get more views, faster sales, and can participate in chat.
                    </p>
                  </div>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="card p-6 sm:p-8 border border-plum/20 rounded-[14px] space-y-5 text-left">
                <div>
                  <label className="text-body-sm font-semibold text-plum mb-2 block">
                    College ID Number <span className="text-plum">*</span>
                  </label>
                  <input
                    value={collegeId}
                    onChange={(e) => setCollegeId(e.target.value)}
                    maxLength={40}
                    placeholder="e.g., 2020MT10678"
                    className="input-base"
                  />
                </div>

                <div>
                  <label className="text-body-sm font-semibold text-plum mb-2 block">
                    Upload College ID Photo <span className="text-plum">*</span>
                  </label>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        setIdFile(e.target.files[0]);
                      }
                    }}
                  />
                  <div
                    className="border-2 border-dashed border-plum/25 rounded-[14px] p-8 text-center cursor-pointer hover:border-plum hover:bg-plum/10 transition-colors"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <UploadCloud className="w-10 h-10 text-plum/50 mx-auto mb-2" strokeWidth={1.75} />
                    <p className="text-body-sm text-plum font-semibold">
                      {status === 'uploading' ? 'Uploading...' : idFile ? idFile.name : 'Drag & drop or click to upload'}
                    </p>
                    <p className="text-body-xs text-plum/70 mt-1">
                      JPG, PNG up to 5MB. Make sure your name and photo are clearly visible.
                    </p>
                  </div>
                </div>

                <div className="card p-3.5 bg-plum/5 border border-plum/20 rounded-xl">
                  <p className="text-body-xs text-plum/70 leading-relaxed">
                    Your ID is only used for verification and is never shared with other users. It will be deleted after verification is complete.
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={status === 'uploading' || !collegeId.trim() || !idFile}
                  className="btn-primary w-full py-3 disabled:opacity-50"
                >
                  {status === 'uploading' ? 'Submitting...' : 'Submit for Verification'}
                </button>
              </form>

              <div className="flex items-center justify-center gap-4 mt-6">
                <Link to="/" className="text-body-sm text-plum/70 hover:text-plum font-medium transition-colors">
                  <X className="w-4 h-4 inline mr-1" strokeWidth={1.75} /> Skip for now
                </Link>
                <span className="text-plum/50">|</span>
                <Link to="/help" className="text-body-sm text-plum/70 hover:text-plum font-medium transition-colors">
                  Need help?
                </Link>
              </div>
            </>
          )}

          {status === 'verified' && (
            <div className="flex items-center justify-center gap-2 mt-6">
              <Check className="w-4 h-4 text-plum" strokeWidth={1.75} />
              <span className="text-body-sm text-on-surface-variant">
                Account fully verified — you can access all features
              </span>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
