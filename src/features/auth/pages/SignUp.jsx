import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, User, School, ArrowRight, Phone, CreditCard, Ticket } from 'lucide-react';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import { BrandTile, BrandWordmark } from '@/components/layout/Header/Logo';
import { BRAND } from '@/config/brand';
import { requestEmailOtp } from '@/features/auth/services/otp.service';
import { getStates, getCities, searchColleges, cleanCollegeName } from '@/utils/colleges';

function highlightMatch(text, query) {
  const q = (query || '').trim();
  if (!q) return text;
  const idx = text.toLowerCase().indexOf(q.toLowerCase());
  if (idx === -1) return text;
  return (
    <>
      {text.slice(0, idx)}
      <mark className="bg-mint text-plum rounded-sm px-0.5">{text.slice(idx, idx + q.length)}</mark>
      {text.slice(idx + q.length)}
    </>
  );
}


export default function SignUp() {
  const navigate = useNavigate();
  const { signUp, signUpWithGoogle } = useAuth();
  const { showToast } = useToast();

  const [name, setName] = useState('');
  const [college, setCollege] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [phone, setPhone] = useState('');
  const [collegeIdNo, setCollegeIdNo] = useState('');
  const [referralCode, setReferralCode] = useState('');

  // State/City + college search (static data, debounced & race-safe)
  const [states, setStates] = useState([]);
  const [cities, setCities] = useState([]);
  const [stateName, setStateName] = useState('');
  const [cityName, setCityName] = useState('');
  const [collegesList, setCollegesList] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [activeOption, setActiveOption] = useState(-1);
  const collegeSearchReqRef = useRef(0);
  const collegeDebounceRef = useRef(null);
  const collegeIdInputRef = useRef(null);

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Load state list once on mount (colleges.json + state-city-index.json fetch
  // in the background; browser caches these as static files after first load).
  useEffect(() => {
    getStates().then(setStates).catch(() => {
      showToast('Could not load college list. Please refresh the page.', 'error');
    });
  }, []);

  useEffect(() => {
    return () => {
      if (collegeDebounceRef.current) clearTimeout(collegeDebounceRef.current);
    };
  }, []);

  const handleStateChange = async (value) => {
    setStateName(value);
    setCityName('');
    setCollege('');
    setCollegesList([]);
    setActiveOption(-1);
    setCities(value ? await getCities(value) : []);
  };

  const handleCityChange = (value) => {
    setCityName(value);
    setCollege('');
    setCollegesList([]);
    setActiveOption(-1);
  };

  const selectCollege = (selectedName) => {
    setCollege(cleanCollegeName(selectedName));
    setShowDropdown(false);
    setActiveOption(-1);
    requestAnimationFrame(() => collegeIdInputRef.current?.focus());
  };

  const handleCollegeSearch = (term) => {
    setCollege(term);
    setActiveOption(-1);
    if (collegeDebounceRef.current) clearTimeout(collegeDebounceRef.current);

    if (!stateName || !cityName || !term.trim()) {
      collegeSearchReqRef.current += 1;
      setCollegesList([]);
      return;
    }

    setShowDropdown(true);
    const reqId = ++collegeSearchReqRef.current;
    collegeDebounceRef.current = setTimeout(async () => {
      const results = await searchColleges(stateName, cityName, term, 8);
      if (collegeSearchReqRef.current === reqId) {
        setCollegesList(results);
      }
    }, 120);
  };

  const handleCollegeKeyDown = (e) => {
    if (!showDropdown && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      setShowDropdown(true);
      return;
    }
    const totalOptions = collegesList.length + (college.trim() ? 1 : 0);
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (totalOptions > 0) setActiveOption((prev) => (prev + 1) % totalOptions);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (totalOptions > 0) setActiveOption((prev) => (prev <= 0 ? totalOptions - 1 : prev - 1));
    } else if (e.key === 'Enter' && showDropdown && activeOption >= 0) {
      e.preventDefault();
      if (activeOption < collegesList.length) {
        selectCollege(collegesList[activeOption]);
      } else {
        selectCollege(college);
      }
    } else if (e.key === 'Escape' || e.key === 'Tab') {
      setShowDropdown(false);
      setActiveOption(-1);
    }
  };

  const handleGoogleSignUp = async () => {
    setLoading(true);
    setError('');
    try {
      await signUpWithGoogle();
      showToast('Signed up with Google successfully!', 'success');
      navigate('/');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Google sign up failed. Please try again.';
      setError(message);
      showToast(message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!name.trim() || !college.trim() || !email || !password || !phone.trim()) {
      setError('Please fill in all required fields');
      showToast('Please fill in all required fields', 'error');
      return;
    }

    // Password validation: letters, numbers, one uppercase, min 8 chars
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;
    if (!passwordRegex.test(password)) {
      const pMsg = 'Password must be min 8 characters, and contain uppercase, lowercase, and numbers';
      setError(pMsg);
      showToast(pMsg, 'error');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      showToast('Passwords do not match', 'error');
      return;
    }

    setLoading(true);
    try {
      await signUp(
        name,
        email,
        password,
        cleanCollegeName(college),
        phone,
        collegeIdNo,
        referralCode,
        stateName,
        cityName
      );

      // Fire-and-forget OTP send so signup navigation isn't blocked
      requestEmailOtp()
        .then((res) => {
          if (res?.maskedEmail) {
            try {
              sessionStorage.setItem(
                'ak_otp_state',
                JSON.stringify({
                  email,
                  maskedEmail: res.maskedEmail,
                  cooldownUntil: Date.now() + (res.cooldownSec || 60) * 1000,
                })
              );
            } catch {
              // ignore storage errors
            }
          }
        })
        .catch(() => {
          showToast("Couldn't send the code — you can resend it on the next screen", 'error');
        });

      showToast('Account created! Enter the 6-digit code sent to your email.', 'success');
      navigate('/verify');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Sign up failed. Please try again.';
      setError(message);
      showToast(message, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2.5 mb-5">
            <BrandTile size="lg" className="shadow-hard-sm" />
            <BrandWordmark className="text-3xl" />
          </Link>
          <h1 className="text-headline-lg text-plum mb-1">Join {BRAND.name}</h1>
          <p className="text-body-lg text-on-surface-variant">Create your account to start buying & selling</p>
        </div>

        <div className="card p-6">
          {/* Sign up with Google */}
          <button
            type="button"
            disabled={loading}
            onClick={handleGoogleSignUp}
            className="btn-secondary w-full flex items-center justify-center gap-2 mb-4 hover:bg-surface-container-low transition-colors disabled:opacity-50"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path
                fill="currentColor"
                d="M12 5.04c1.66 0 3.2.57 4.38 1.69l3.27-3.27C17.67 1.53 14.98 1 12 1 7.35 1 3.37 3.68 1.37 7.56l3.87 3c.96-2.88 3.66-5.52 6.76-5.52z"
              />
              <path
                fill="currentColor"
                d="M23.49 12.27c0-.81-.07-1.59-.2-2.36H12v4.51h6.43c-.28 1.47-1.11 2.72-2.36 3.56l3.66 2.84c2.14-1.97 3.37-4.88 3.37-8.55z"
              />
              <path
                fill="currentColor"
                d="M5.24 14.56c-.25-.76-.39-1.57-.39-2.4 0-.83.14-1.64.39-2.4L1.37 6.76C.49 8.5 0 10.45 0 12.5s.49 4 1.37 5.74l3.87-3.18z"
              />
              <path
                fill="currentColor"
                d="M12 23c3.24 0 5.97-1.07 7.96-2.91l-3.66-2.84c-1.1.74-2.52 1.18-4.3 1.18-3.1 0-5.8-2.64-6.76-5.52l-3.87 3C3.37 20.32 7.35 23 12 23z"
              />
            </svg>
            Sign up with Google
          </button>

          <div className="flex items-center gap-2 mb-4">
            <div className="flex-1 h-px bg-outline-variant/30" />
            <span className="text-body-sm text-outline font-medium">or register manually</span>
            <div className="flex-1 h-px bg-outline-variant/30" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-body-sm font-medium text-on-surface mb-1.5 block">Full Name <span className="text-secondary">*</span></label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-outline pointer-events-none" />
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  className="input-base !pl-10"
                  required
                />
              </div>
            </div>

            <div>
              <label className="text-body-sm font-medium text-on-surface mb-1.5 block">Phone Number <span className="text-secondary">*</span></label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-outline pointer-events-none" />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. +91 9876543210"
                  className="input-base !pl-10"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-body-sm font-medium text-on-surface mb-1.5 block">State <span className="text-secondary">*</span></label>
                <select
                  value={stateName}
                  onChange={(e) => handleStateChange(e.target.value)}
                  className="input-base"
                  required
                >
                  <option value="" disabled>Select state</option>
                  {states.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-body-sm font-medium text-on-surface mb-1.5 block">City <span className="text-secondary">*</span></label>
                <select
                  value={cityName}
                  onChange={(e) => handleCityChange(e.target.value)}
                  className="input-base"
                  disabled={!stateName}
                  required
                >
                  <option value="" disabled>Select city</option>
                  {cities.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="relative z-20">
              <label htmlFor="signup-college" className="text-body-sm font-medium text-on-surface mb-1.5 block">College / University <span className="text-secondary">*</span></label>
              <div className="relative">
                <School className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-outline pointer-events-none" />
                <input
                  id="signup-college"
                  role="combobox"
                  aria-expanded={showDropdown && Boolean(college.trim())}
                  aria-controls="signup-college-listbox"
                  aria-activedescendant={activeOption >= 0 ? `college-opt-${activeOption}` : undefined}
                  aria-autocomplete="list"
                  autoComplete="off"
                  value={college}
                  onChange={(e) => handleCollegeSearch(e.target.value)}
                  onFocus={() => {
                    if (college.trim()) setShowDropdown(true);
                  }}
                  onBlur={() => {
                    setShowDropdown(false);
                    setActiveOption(-1);
                  }}
                  onKeyDown={handleCollegeKeyDown}
                  placeholder={stateName && cityName ? 'e.g., IEM or MNIT Jaipur' : 'Select state & city first'}
                  className="input-base !pl-10"
                  disabled={!stateName || !cityName}
                  required
                />
              </div>
              {showDropdown && stateName && cityName && college.trim() && (
                <ul
                  id="signup-college-listbox"
                  role="listbox"
                  className="absolute left-0 right-0 mt-1.5 max-h-60 overflow-y-auto surface-floating z-[var(--z-dropdown)] text-left p-1 list-none m-0"
                >
                  {collegesList.map((col, idx) => (
                    <li
                      key={col}
                      id={`college-opt-${idx}`}
                      role="option"
                      aria-selected={activeOption === idx}
                      onMouseDown={(e) => {
                        e.preventDefault();
                        selectCollege(col);
                      }}
                      className={`min-h-[44px] px-3 py-2 flex items-center text-body-sm text-plum rounded-[10px] cursor-pointer transition-colors ${
                        activeOption === idx ? 'bg-mint/40' : 'hover:bg-mint/25'
                      }`}
                    >
                      <span className="leading-snug">{highlightMatch(col, college)}</span>
                    </li>
                  ))}
                  <li
                    id={`college-opt-${collegesList.length}`}
                    role="option"
                    aria-selected={activeOption === collegesList.length}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      selectCollege(college);
                    }}
                    className={`min-h-[44px] px-3 py-2 flex items-center text-body-xs font-semibold text-plum rounded-[10px] cursor-pointer border-t border-plum/15 mt-1 pt-2 transition-colors ${
                      activeOption === collegesList.length ? 'bg-mint/40' : 'hover:bg-mint/25'
                    }`}
                  >
                    I can&apos;t find my college — use what I typed
                  </li>
                </ul>
              )}
            </div>

            <div>
              <label className="text-body-sm font-medium text-on-surface mb-1.5 block">College ID No (optional)</label>
              <div className="relative">
                <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-outline pointer-events-none" />
                <input
                  ref={collegeIdInputRef}
                  value={collegeIdNo}
                  onChange={(e) => setCollegeIdNo(e.target.value)}
                  placeholder="e.g., 2020CS10345"
                  className="input-base !pl-10"
                />
              </div>
            </div>

            <div>
              <label className="text-body-sm font-medium text-on-surface mb-1.5 block">Email Address <span className="text-secondary">*</span></label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-outline pointer-events-none" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="input-base !pl-10"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-body-sm font-medium text-on-surface mb-1.5 block">Password <span className="text-secondary">*</span></label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-outline pointer-events-none" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min 8 characters"
                    className="input-base !pl-10 !pr-10"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="text-body-sm font-medium text-on-surface mb-1.5 block">Confirm Password <span className="text-secondary">*</span></label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-outline pointer-events-none" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repeat password"
                    className="input-base !pl-10 !pr-10"
                    required
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="text-body-sm text-primary font-semibold hover:underline flex items-center gap-1"
              >
                {showPassword ? 'Hide Passwords' : 'Show Passwords'}
              </button>
            </div>

            <div>
              <label className="text-body-sm font-medium text-on-surface mb-1.5 block">Referral Code (optional)</label>
              <div className="relative">
                <Ticket className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-outline pointer-events-none" />
                <input
                  value={referralCode}
                  onChange={(e) => setReferralCode(e.target.value)}
                  placeholder="e.g., ACADKART50"
                  className="input-base !pl-10"
                />
              </div>
            </div>

            {error && (
              <div className="p-3 rounded-btn bg-error-container/50 border-l-4 border-l-error">
                <p className="text-body-sm text-error">{error}</p>
              </div>
            )}

            <button type="submit" disabled={loading} className="btn-primary w-full disabled:opacity-50">
              {loading ? 'Creating account...' : 'Sign Up'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-outline-variant/30 text-center">
            <p className="text-body-sm text-on-surface-variant">
              Already have an account?{' '}
              <Link to="/login" className="text-primary font-semibold hover:underline">
                Sign in
              </Link>
            </p>
          </div>
        </div>

        <div className="card p-4 mt-4 bg-surface-container-low">
          <p className="text-body-sm text-on-surface-variant text-center">
            After signup, you'll need to verify your college ID before posting or chatting.
          </p>
        </div>
      </div>
    </div>
  );
}
