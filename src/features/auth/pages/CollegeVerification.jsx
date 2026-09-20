import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BadgeCheck, Clock, UploadCloud, CreditCard, Check, X, ShieldAlert } from 'lucide-react';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { PageHeader } from '@/components/layout/Breadcrumbs';
import { useToast } from '@/hooks/useToast';
import { fetchOtpCode, sendOtpCode } from '@/features/auth/services/verification.service';


export default function CollegeVerification() {
  const { user, updateProfile } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [status, setStatus] = useState(user?.verified ? 'verified' : 'idle');
  const [collegeId, setCollegeId] = useState('');

  // OTP Verification State
  const [otp, setOtp] = useState(Array(6).fill(''));
  const [timeLeft, setTimeLeft] = useState(600); // 10 minutes
  const [resendDisabledTime, setResendDisabledTime] = useState(0);
  const [otpError, setOtpError] = useState('');
  const [verifyingOtp, setVerifyingOtp] = useState(false);

  useEffect(() => {
    if (user && !user.emailVerified && timeLeft > 0) {
      const timer = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [user, timeLeft]);

  useEffect(() => {
    if (resendDisabledTime > 0) {
      const timer = setInterval(() => {
        setResendDisabledTime((prev) => prev - 1);
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [resendDisabledTime]);

  const handleOtpChange = (value, index) => {
    if (isNaN(Number(value))) return;
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Auto-advance focus
    if (value !== '' && index < 5) {
      document.getElementById(`otp-${index + 1}`)?.focus();
    }

    // Auto-submit when all 6 digits are filled
    if (newOtp.every((digit) => digit !== '')) {
      const fullCode = newOtp.join('');
      handleVerifyOtp(fullCode);
    }
  };

  const handleOtpKeyDown = (e, index) => {
    if (e.key === 'Backspace' && otp[index] === '' && index > 0) {
      const newOtp = [...otp];
      newOtp[index - 1] = '';
      setOtp(newOtp);
      document.getElementById(`otp-${index - 1}`)?.focus();
    }
  };

  const handleVerifyOtp = async (codeStr) => {
    if (!user) return;
    const finalCode = codeStr || otp.join('');
    if (finalCode.length < 6) {
      setOtpError('Please enter all 6 digits');
      return;
    }

    if (timeLeft <= 0) {
      setOtpError('The verification code has expired. Please click "Resend Code" to generate a new one.');
      return;
    }

    setVerifyingOtp(true);
    setOtpError('');

    try {
      const data = await fetchOtpCode(user.id);

      if (!data) {
        setOtpError('No verification code found. Please request a new one.');
        return;
      }

      if (data.code !== finalCode) {
        setOtpError('Invalid verification code');
        return;
      }

      if (Date.now() > data.expiresAt) {
        setOtpError('Verification code has expired. Please request a new one.');
        return;
      }

      await updateProfile({ emailVerified: true });
      showToast('Email verified successfully!', 'success');
    } catch (e) {
      console.error(e);
      setOtpError('Verification failed. Please try again.');
    } finally {
      setVerifyingOtp(false);
    }
  };

  const handleResendOtp = async () => {
    if (!user) return;
    try {
      await sendOtpCode(user.email, user.id);
      setTimeLeft(600);
      setResendDisabledTime(30);
      setOtp(Array(6).fill(''));
      setOtpError('');
      showToast('New verification code sent!', 'success');
    } catch (e) {
      console.error(e);
      showToast('Failed to resend code. Please try again.', 'error');
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!collegeId.trim()) return;
    setStatus('uploading');
    setTimeout(() => {
      setStatus('pending');
    }, 1500);
  };

  const simulateApproval = () => {
    setStatus('verified');
    updateProfile({ verified: true });
  };

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-body-lg text-outline">Loading...</div>
      </div>
    );
  }

  // Render OTP Verification Screen first
  if (!user.emailVerified) {
    const minStr = String(Math.floor(timeLeft / 60)).padStart(2, '0');
    const secStr = String(timeLeft % 60).padStart(2, '0');
    const isExpired = timeLeft <= 0;

    return (
      <div className="max-w-md mx-auto px-4 py-12">
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4 animate-pulse">
            <BadgeCheck className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-headline-lg text-on-surface mb-1">Verify Email Address</h1>
          <p className="text-body-lg text-on-surface-variant">We sent a 6-digit OTP code to {user.email}</p>
        </div>

        <div className="card p-6 space-y-6">
          <div>
            <label className="text-body-sm font-medium text-on-surface mb-2 block text-center">
              Enter 6-Digit Code
            </label>
            <div className="flex gap-2 justify-center">
              {otp.map((digit, idx) => (
                <input
                  key={idx}
                  id={`otp-${idx}`}
                  type="text"
                  maxLength={1}
                  value={digit}
                  disabled={isExpired || verifyingOtp}
                  onChange={(e) => handleOtpChange(e.target.value, idx)}
                  onKeyDown={(e) => handleOtpKeyDown(e, idx)}
                  className="w-12 h-12 text-center text-headline-md font-bold border border-outline-variant rounded-btn focus:border-primary focus:ring-1 focus:ring-primary outline-none disabled:opacity-50"
                />
              ))}
            </div>
          </div>

          <div className="text-center text-body-sm">
            {isExpired ? (
              <span className="text-error font-semibold flex items-center justify-center gap-1.5">
                <ShieldAlert className="w-4 h-4" /> Code Expired
              </span>
            ) : (
              <span className="text-on-surface-variant font-medium">
                Time remaining: <strong className="text-primary">{minStr}:{secStr}</strong>
              </span>
            )}
          </div>

          {otpError && (
            <div className="p-3 rounded-btn bg-error-container/50 border-l-4 border-l-error">
              <p className="text-body-sm text-error">{otpError}</p>
            </div>
          )}

          <button
            type="button"
            disabled={isExpired || verifyingOtp || otp.some((d) => d === '')}
            onClick={() => handleVerifyOtp()}
            className="btn-primary w-full disabled:opacity-50"
          >
            {verifyingOtp ? 'Verifying...' : 'Verify Email'}
          </button>

          <div className="text-center pt-2 border-t border-outline-variant/30">
            {resendDisabledTime > 0 ? (
              <span className="text-body-sm text-outline">
                Resend code in {resendDisabledTime}s
              </span>
            ) : (
              <button
                type="button"
                onClick={handleResendOtp}
                className="text-body-sm text-primary font-semibold hover:underline"
              >
                Resend Code
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Once email OTP is verified, present College ID Verification
  return (
    <div className="max-w-2xl mx-auto px-4 md:px-12 py-6">
      <PageHeader
        title="College Verification"
        subtitle="Verify your student status to post ads and chat with sellers"
      />

      {status === 'verified' && (
        <div className="card p-8 text-center">
          <div className="w-16 h-16 rounded-full bg-tertiary-container/10 flex items-center justify-center mx-auto mb-4">
            <BadgeCheck className="w-8 h-8 text-tertiary-container" />
          </div>
          <h2 className="text-headline-lg text-on-surface mb-2">You're verified!</h2>
          <p className="text-body-lg text-on-surface-variant mb-6">
            Your college ID has been verified. You can now post ads and chat with other students.
          </p>
          <div className="flex gap-3 justify-center">
            <Link to="/sell" className="btn-primary">Post an Ad</Link>
            <Link to="/" className="btn-secondary">Go to Home</Link>
          </div>
        </div>
      )}

      {status === 'pending' && (
        <div className="card p-8 text-center">
          <div className="w-16 h-16 rounded-full bg-secondary-container/10 flex items-center justify-center mx-auto mb-4">
            <Clock className="w-8 h-8 text-secondary-container" />
          </div>
          <h2 className="text-headline-lg text-on-surface mb-2">Verification in progress</h2>
          <p className="text-body-lg text-on-surface-variant mb-2">
            Your college ID is being reviewed. This usually takes 1-2 business days.
          </p>
          <p className="text-body-sm text-outline mb-6">
            We'll notify you once your account is verified.
          </p>
          <div className="card p-4 bg-surface-container-low text-left mb-4">
            <div className="flex items-center gap-2 mb-2">
              <CreditCard className="w-5 h-5 text-on-surface-variant" />
              <span className="text-body-lg font-medium text-on-surface">Submitted ID: {collegeId}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="badge bg-secondary-container/10 text-secondary">Pending Review</span>
            </div>
          </div>
          <button onClick={simulateApproval} className="btn-secondary text-body-sm">
            Simulate approval (demo)
          </button>
        </div>
      )}

      {(status === 'idle' || status === 'uploading') && (
        <>
          <div className="card p-4 mb-4 bg-primary/5">
            <div className="flex items-start gap-3">
              <BadgeCheck className="w-5 h-5 text-primary shrink-0 mt-0.5" />
              <div>
                <p className="text-body-lg font-medium text-on-surface">Why verify?</p>
                <p className="text-body-sm text-on-surface-variant mt-0.5">
                  Verification builds trust on Acadkart. Verified sellers get more views, faster sales, and can participate in chat.
                </p>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="card p-6 space-y-4">
            <div>
              <label className="text-body-lg font-semibold text-on-surface mb-2 block">
                College ID Number <span className="text-secondary">*</span>
              </label>
              <input
                value={collegeId}
                onChange={(e) => setCollegeId(e.target.value)}
                placeholder="e.g., 2020MT10678"
                className="input-base"
              />
            </div>

            <div>
              <label className="text-body-lg font-semibold text-on-surface mb-2 block">
                Upload College ID Photo <span className="text-secondary">*</span>
              </label>
              <div className="border-2 border-dashed border-outline-variant rounded-card p-8 text-center cursor-pointer hover:border-primary hover:bg-surface-container-low/50 transition-all">
                <UploadCloud className="w-10 h-10 text-outline mx-auto mb-2" />
                <p className="text-body-lg text-on-surface font-medium">
                  {status === 'uploading' ? 'Uploading...' : 'Drag & drop or click to upload'}
                </p>
                <p className="text-body-sm text-on-surface-variant mt-1">
                  JPG, PNG up to 5MB. Make sure your name and photo are clearly visible.
                </p>
              </div>
            </div>

            <div className="card p-3 bg-surface-container-low">
              <p className="text-body-sm text-on-surface-variant">
                Your ID is only used for verification and is never shared with other users. It will be deleted after verification is complete.
              </p>
            </div>

            <button
              type="submit"
              disabled={status === 'uploading' || !collegeId.trim()}
              className="btn-primary w-full disabled:opacity-50"
            >
              {status === 'uploading' ? 'Submitting...' : 'Submit for Verification'}
            </button>
          </form>

          <div className="flex items-center justify-center gap-4 mt-6">
            <Link to="/" className="text-body-sm text-on-surface-variant hover:text-primary">
              <X className="w-4 h-4 inline mr-1" /> Skip for now
            </Link>
            <span className="text-outline">|</span>
            <Link to="/help" className="text-body-sm text-on-surface-variant hover:text-primary">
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
