import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BadgeCheck, Clock, UploadCloud, CreditCard, Check, X, ShieldAlert } from 'lucide-react';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { PageHeader } from '@/components/layout/Breadcrumbs';
import { useToast } from '@/hooks/useToast';
import { sendVerificationEmail, checkEmailVerified, submitCollegeId, subscribeToVerificationRequest } from '@/features/auth/services/verification.service';


export default function CollegeVerification() {
  const { user, updateProfile, refreshUser } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [status, setStatus] = useState(user?.verified ? 'verified' : 'idle');
  const [collegeId, setCollegeId] = useState('');

  // Email verification state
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
      } else if (req?.status === 'approved') {
        refreshUser();
      } else if (req?.status === 'pending') {
        setStatus('pending');
      } else {
        // Don't override 'uploading' status
        setStatus((prev) => prev === 'uploading' ? prev : 'idle');
      }
    });
    return () => unsubscribe();
  }, [user]);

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

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!collegeId.trim() || !idFile) {
      showToast('Please enter your college ID and upload a photo', 'error');
      return;
    }
    setStatus('uploading');
    try {
      await submitCollegeId(user.id, collegeId, idFile);
      showToast('College ID submitted for verification!', 'success');
      setStatus('pending');
    } catch (err) {
      console.error(err);
      showToast(err.message || 'Submission failed. Please try again.', 'error');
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

  // Render Email Verification Screen (link-based)
  if (!user.emailVerified) {
    return (
      <div className="max-w-md mx-auto px-4 py-12">
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-full bg-indigo-50 border border-indigo-100 flex items-center justify-center mx-auto mb-4 animate-pulse">
            <BadgeCheck className="w-8 h-8 text-indigo-600" />
          </div>
          <h1 className="font-display text-3xl font-bold text-slate-900 mb-1">Verify Email Address</h1>
          <p className="text-body-sm text-slate-500">
            We sent a verification link to {user.email}. Click it, then press the button below.
          </p>
        </div>

        <div className="card p-6 sm:p-8 border border-slate-200/80 rounded-2xl shadow-sm bg-white space-y-6">
          {emailMsg && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200">
              <p className="text-body-sm text-red-700 font-semibold">{emailMsg}</p>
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

          <div className="text-center pt-2 border-t border-slate-100">
            {resendCooldown > 0 ? (
              <span className="text-body-sm text-slate-400">
                Resend link in {resendCooldown}s
              </span>
            ) : (
              <button
                type="button"
                onClick={handleResendLink}
                className="text-body-sm text-indigo-600 font-semibold hover:underline"
              >
                Resend link
              </button>
            )}
          </div>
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
        <div className="card p-8 text-center border border-slate-200/80 rounded-2xl shadow-sm bg-white">
          <div className="w-16 h-16 rounded-full bg-emerald-50 border border-emerald-100 flex items-center justify-center mx-auto mb-4">
            <BadgeCheck className="w-8 h-8 text-emerald-600" />
          </div>
          <h2 className="font-display text-3xl font-bold text-slate-900 mb-2">You're verified!</h2>
          <p className="text-body-sm text-slate-600 mb-6">
            Your college ID has been verified. You can now post ads and chat with other students.
          </p>
          <div className="flex gap-3 justify-center">
            <Link to="/sell" className="btn-primary py-2.5 px-6">Post an Ad</Link>
            <Link to="/" className="btn-secondary py-2.5 px-6">Go to Home</Link>
          </div>
        </div>
      )}

      {status === 'pending' && (
        <div className="card p-8 text-center border border-slate-200/80 rounded-2xl shadow-sm bg-white">
          <div className="w-16 h-16 rounded-full bg-amber-50 border border-amber-100 flex items-center justify-center mx-auto mb-4">
            <Clock className="w-8 h-8 text-amber-600" />
          </div>
          <h2 className="font-display text-3xl font-bold text-slate-900 mb-2">Verification in progress</h2>
          <p className="text-body-sm text-slate-600 mb-2">
            Your college ID is being reviewed. This usually takes 1-2 business days.
          </p>
          <p className="text-body-xs text-slate-400 mb-6">
            We'll notify you once your account is verified.
          </p>
          <div className="card p-4 bg-slate-50 border border-slate-200/60 rounded-xl text-left mb-4">
            <div className="flex items-center gap-2 mb-2">
              <CreditCard className="w-5 h-5 text-slate-600" />
              <span className="text-body-sm font-bold text-slate-900">Submitted ID: {collegeId}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="badge bg-amber-100 text-amber-800">Pending Review</span>
            </div>
          </div>
        </div>
      )}

      {(status === 'idle' || status === 'uploading') && (
        <>
          <div className="card p-4 mb-5 bg-indigo-50/60 border border-indigo-100 rounded-2xl">
            <div className="flex items-start gap-3">
              <BadgeCheck className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
              <div className="text-left">
                <p className="text-body-sm font-bold text-slate-900">Why verify?</p>
                <p className="text-body-xs text-slate-600 mt-0.5 leading-relaxed">
                  Verification builds trust on Acadkart. Verified sellers get more views, faster sales, and can participate in chat.
                </p>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="card p-6 sm:p-8 border border-slate-200/80 rounded-2xl shadow-sm bg-white space-y-5 text-left">
            <div>
              <label className="text-body-sm font-semibold text-slate-900 mb-2 block">
                College ID Number <span className="text-rose-500">*</span>
              </label>
              <input
                value={collegeId}
                onChange={(e) => setCollegeId(e.target.value)}
                placeholder="e.g., 2020MT10678"
                className="input-base"
              />
            </div>

            <div>
              <label className="text-body-sm font-semibold text-slate-900 mb-2 block">
                Upload College ID Photo <span className="text-rose-500">*</span>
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
                className="border-2 border-dashed border-slate-200 rounded-2xl p-8 text-center cursor-pointer hover:border-indigo-600 hover:bg-slate-50/60 transition-all"
                onClick={() => fileInputRef.current?.click()}
              >
                <UploadCloud className="w-10 h-10 text-slate-400 mx-auto mb-2" />
                <p className="text-body-sm text-slate-900 font-semibold">
                  {status === 'uploading' ? 'Uploading...' : idFile ? idFile.name : 'Drag & drop or click to upload'}
                </p>
                <p className="text-body-xs text-slate-500 mt-1">
                  JPG, PNG up to 5MB. Make sure your name and photo are clearly visible.
                </p>
              </div>
            </div>

            <div className="card p-3.5 bg-slate-50 border border-slate-200/60 rounded-xl">
              <p className="text-body-xs text-slate-500 leading-relaxed">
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
            <Link to="/" className="text-body-sm text-slate-500 hover:text-indigo-600 font-medium transition-colors">
              <X className="w-4 h-4 inline mr-1" /> Skip for now
            </Link>
            <span className="text-slate-300">|</span>
            <Link to="/help" className="text-body-sm text-slate-500 hover:text-indigo-600 font-medium transition-colors">
              Need help?
            </Link>
          </div>
        </>
      )}

      {status === 'verified' && (
        <div className="flex items-center justify-center gap-2 mt-6">
          <Check className="w-4 h-4 text-tertiary-container" />
          <span className="text-body-sm text-on-surface-variant">
            Account fully verified — you can access all features
          </span>
        </div>
      )}
    </div>
  );
}
