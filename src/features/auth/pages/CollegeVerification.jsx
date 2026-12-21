import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { BadgeCheck, Clock, UploadCloud, CreditCard, Check, X, ShieldAlert, RefreshCw, Mail } from 'lucide-react';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { PageHeader } from '@/components/layout/Breadcrumbs';
import { useToast } from '@/hooks/useToast';
import { sendVerificationEmail, checkEmailVerified, submitCollegeId, subscribeToVerificationRequest } from '@/features/auth/services/verification.service';
import { requestEmailOtp, verifyEmailOtp } from '@/features/auth/services/otp.service';
import { KineticOtpInput } from '@/components/ui/KineticOtpInput';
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

export default function CollegeVerification() {
  const { user, refreshUser, signOut } = useAuth();
  const { showToast } = useToast();

  const [status, setStatus] = useState(user?.verified ? 'verified' : 'idle');
  const [collegeId, setCollegeId] = useState('');
  const [submittedCollegeId, setSubmittedCollegeId] = useState('');
  const [wasRejected, setWasRejected] = useState(false);
  const [submitError, setSubmitError] = useState(null); // { message, showRefresh }
  const [refreshingSession, setRefreshingSession] = useState(false);

  // Email verification state (OTP default + link fallback)
  const [useLinkFallback, setUseLinkFallback] = useState(false);
  const [maskedEmail, setMaskedEmail] = useState('');
  const [otpSendError, setOtpSendError] = useState('');
  const [sendingOtp, setSendingOtp] = useState(false);
  const otpAutoSentRef = useRef(false);
  const [emailMsg, setEmailMsg] = useState('');
  const [resendCooldown, setResendCooldown] = useState(0);
  const [checking, setChecking] = useState(false);

  // College ID file upload
  const [idFile, setIdFile] = useState(null);
  const fileInputRef = useRef(null);

  // Resend cooldown timer
  useEffect(() => {
    if (resendCooldown > 0) {
      const timer = setInterval(() => {
        setResendCooldown((prev) => prev - 1);
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [resendCooldown]);

  // Subscribe to verification request status
  useEffect(() => {
    if (!user) return;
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
        // Don't override 'uploading' status
        setStatus((prev) => (prev === 'uploading' ? prev : 'idle'));
      }
    });
    return () => unsubscribe();
  }, [user]);

  // On mount for unverified email users, hydrate session or send OTP once
  useEffect(() => {
    if (!user || user.emailVerified || useLinkFallback || otpAutoSentRef.current) return;
    otpAutoSentRef.current = true;

    const saved = readOtpSession();
    const matchesUser = saved && (saved.uid === user.id || saved.email === user.email);
    if (matchesUser && saved.maskedEmail) {
      setMaskedEmail(saved.maskedEmail);
      const remaining = Math.max(0, Math.ceil(((saved.cooldownUntil || 0) - Date.now()) / 1000));
      if (remaining > 0) setResendCooldown(remaining);
      return;
    }

    setMaskedEmail(maskLocalEmail(user.email));
    handleSendOtp(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, user?.emailVerified, useLinkFallback]);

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
      setResendCooldown(nextCooldown);
      writeOtpSession({
        uid: user.id,
        email: user.email,
        maskedEmail: nextMasked,
        cooldownUntil: Date.now() + nextCooldown * 1000,
      });
      if (!silent) showToast('New 6-digit code sent to your email.', 'success');
    } catch (err) {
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
    try {
      await sendVerificationEmail();
      setResendCooldown(60);
      setEmailMsg('');
      showToast('Verification link sent!', 'success');
    } catch (e) {
      console.error(e);
      showToast('Failed to resend link. Please try again.', 'error');
    }
  };

  const handleRefreshSession = async () => {
    setRefreshingSession(true);
    try {
      await refreshUser();
      setSubmitError(null);
      showToast('Session refreshed. Please try submitting again.', 'success');
    } catch (err) {
      console.error('[verification] refreshUser failed:', { code: err?.code, message: err?.message });
      showToast("Couldn't refresh your session. Please sign out and sign in again.", 'error');
    } finally {
      setRefreshingSession(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmedId = collegeId.trim();
    if (!trimmedId || !idFile) {
      showToast('Please enter your college ID and upload a photo', 'error');
      return;
    }
    if (trimmedId.length > 40) {
      showToast('College ID must be 40 characters or fewer', 'error');
      return;
    }
    setSubmitError(null);
    setStatus('uploading');
    try {
      await submitCollegeId(user.id, trimmedId, idFile);
      setSubmittedCollegeId(trimmedId);
      setWasRejected(false);
      showToast('College ID submitted for verification!', 'success');
      setStatus('pending');
    } catch (err) {
      console.error('[verification] handleSubmit error:', { code: err?.code, message: err?.message });

      if (err?.code === 'verification/already-approved') {
        try {
          await refreshUser();
        } catch (refreshErr) {
          console.error('[verification] refreshUser after already-approved failed:', refreshErr);
        }
        showToast('You are already verified', 'success');
        setStatus('verified');
        return;
      }

      if (err?.code === 'verification/already-pending') {
        showToast('Your verification is already under review', 'info');
        setStatus('pending');
        return;
      }

      const isPermDenied = err?.code === 'permission-denied';
      const safeMessage = isPermDenied
        ? "We couldn't submit your request. Refresh your session and try again."
        : (err?.message && !/missing or insufficient permissions/i.test(err.message)
          ? err.message
          : "We couldn't submit your request. Please try again.");

      setSubmitError({ message: safeMessage, showRefresh: isPermDenied });
      showToast(safeMessage, 'error');
      setStatus('idle');
    }
  };

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-body-lg text-outline">Loading...</div>
      </div>
    );
  }

  // Render Email Verification Screen (6-digit OTP default + link fallback)
  if (!user.emailVerified) {
    return (
      <div className="max-w-md mx-auto px-4 py-12">
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-full bg-mint/30 border border-plum/40 flex items-center justify-center mx-auto mb-4">
            <Mail className="w-7 h-7 text-plum" strokeWidth={1.75} />
          </div>
          <h1 className="font-display text-3xl font-bold text-plum mb-1.5">Verify your email</h1>
          <p className="text-body-sm text-plum/70">
            {useLinkFallback
              ? `We sent a verification link to ${user.email}. Click it, then press the button below.`
              : `We sent a 6-digit code to ${maskedEmail || maskLocalEmail(user.email)}`}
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
                    onClick={() => setUseLinkFallback(true)}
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
                      onClick={handleResendLink}
                      className="text-body-sm text-plum font-semibold hover:underline"
                    >
                      Resend link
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
            onClick={signOut}
            className="text-body-xs text-plum/70 hover:text-plum font-medium underline underline-offset-4"
          >
            Wrong account? Sign out
          </button>
        </div>
      </div>
    );
  }

  // Once email is verified, present College ID Verification
  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
      <PageHeader
        title="College Verification"
        subtitle="Verify your student status to post ads and chat with sellers"
      />

      {status === 'verified' && (
        <div className="card p-8 text-center border border-plum/20 rounded-2xl shadow-sm">
          <div className="w-16 h-16 rounded-full bg-mint border border-plum flex items-center justify-center mx-auto mb-4">
            <BadgeCheck className="w-8 h-8 text-plum" />
          </div>
          <h2 className="font-display text-3xl font-bold text-plum mb-2">You're verified!</h2>
          <p className="text-body-sm text-plum/70 mb-6">
            Your college ID has been verified. You can now post ads and chat with other students.
          </p>
          <div className="flex gap-3 justify-center">
            <Link to="/sell" className="btn-primary py-2.5 px-6">Post an Ad</Link>
            <Link to="/" className="btn-secondary py-2.5 px-6">Go to Home</Link>
          </div>
        </div>
      )}

      {status === 'pending' && (
        <div className="card p-8 text-center border border-plum/20 rounded-2xl shadow-sm">
          <div className="w-16 h-16 rounded-full bg-mint/40 border border-plum/40 flex items-center justify-center mx-auto mb-4">
            <Clock className="w-8 h-8 text-plum" />
          </div>
          <h2 className="font-display text-3xl font-bold text-plum mb-2">Verification in progress</h2>
          <p className="text-body-sm text-plum/70 mb-2">
            Your college ID is being reviewed. This usually takes 1-2 business days.
          </p>
          <p className="text-body-xs text-plum/50 mb-6">
            We'll notify you once your account is verified.
          </p>
          <div className="card p-4 bg-plum/5 border border-plum/20 rounded-xl text-left mb-4">
            <div className="flex items-center gap-2 mb-2">
              <CreditCard className="w-5 h-5 text-plum/70" />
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
            <div className="p-4 mb-5 rounded-[14px] bg-plum text-cream border border-plum text-left space-y-2.5" role="alert">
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
                <button
                  type="button"
                  onClick={handleRefreshSession}
                  disabled={refreshingSession}
                  className="inline-flex items-center gap-1.5 pl-8 text-body-xs font-semibold text-cream underline underline-offset-4 hover:text-mint disabled:opacity-60"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${refreshingSession ? 'animate-spin' : ''}`} strokeWidth={1.75} />
                  {refreshingSession ? 'Refreshing session...' : 'Refresh session'}
                </button>
              )}
            </div>
          )}

          <div className="card p-4 mb-5 bg-mint/30 border border-plum/40 rounded-2xl">
            <div className="flex items-start gap-3">
              <BadgeCheck className="w-5 h-5 text-plum shrink-0 mt-0.5" />
              <div className="text-left">
                <p className="text-body-sm font-bold text-plum">Why verify?</p>
                <p className="text-body-xs text-plum/70 mt-0.5 leading-relaxed">
                  Verification builds trust on {BRAND.name}. Verified sellers get more views, faster sales, and can participate in chat.
                </p>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="card p-6 sm:p-8 border border-plum/20 rounded-2xl shadow-sm space-y-5 text-left">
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
                className="border-2 border-dashed border-plum/20 rounded-2xl p-8 text-center cursor-pointer hover:border-plum hover:bg-plum/10 transition-all"
                onClick={() => fileInputRef.current?.click()}
              >
                <UploadCloud className="w-10 h-10 text-plum/50 mx-auto mb-2" />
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
              <X className="w-4 h-4 inline mr-1" /> Skip for now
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
          <Check className="w-4 h-4 text-plum" />
          <span className="text-body-sm text-on-surface-variant">
            Account fully verified — you can access all features
          </span>
        </div>
      )}
    </div>
  );
}
