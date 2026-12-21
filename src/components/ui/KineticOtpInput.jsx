import { useEffect, useId, useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { Check, AlertCircle } from 'lucide-react';
import { cn } from '@/utils/cn';

/**
 * KineticOtpInput — 6-digit OTP input styled strictly to Acadkart's 3-color palette.
 * - Single hidden input with autocomplete="one-time-code" and paste support.
 * - Sliding layoutId active slot indicator.
 * - Opacity pulse during verification (no gradients).
 * - Joined solid-plum error block with shake animation and AlertCircle icon.
 * - Mint check circle on success.
 * - Never includes any demo fallback or hardcoded code.
 */
export function KineticOtpInput({
  length = 6,
  onVerify,
  onComplete,
  onSuccess,
  autoResetDelay = 0,
  hintText = 'Check your inbox and spam folder',
  autoFocus = false,
  label = 'Email verification code',
  className,
}) {
  const verifyHandler = onVerify || onComplete;
  if (typeof verifyHandler !== 'function') {
    throw new Error('KineticOtpInput requires an async onVerify (or onComplete) prop.');
  }

  const prefersReduced = useReducedMotion();
  const inputRef = useRef(null);
  const resetTimerRef = useRef(null);
  const inputId = useId();
  const indicatorId = useId();

  const [value, setValue] = useState('');
  const [focused, setFocused] = useState(false);
  const [status, setStatus] = useState('idle'); // 'idle' | 'verifying' | 'success' | 'error'
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    return () => {
      if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (autoFocus && inputRef.current) {
      inputRef.current.focus();
    }
  }, [autoFocus]);

  const activeIndex = Math.min(value.length, length - 1);

  const reset = () => {
    setValue('');
    setStatus('idle');
    setErrorMessage('');
    requestAnimationFrame(() => inputRef.current?.focus());
  };

  const submitCode = async (code) => {
    setStatus('verifying');
    setErrorMessage('');
    try {
      await verifyHandler(code);
      setStatus('success');
      if (typeof onSuccess === 'function') {
        await onSuccess(code);
      }
      if (autoResetDelay > 0) {
        resetTimerRef.current = setTimeout(reset, autoResetDelay);
      }
    } catch (err) {
      const msg =
        err instanceof Error && err.message
          ? err.message
          : 'Invalid code, try again';
      setErrorMessage(msg);
      setStatus('error');
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  };

  const updateValue = (raw) => {
    if (status === 'verifying' || status === 'success') return;
    const digits = String(raw || '').replace(/\D/g, '').slice(0, length);
    if (status === 'error') {
      setStatus('idle');
      setErrorMessage('');
    }
    setValue(digits);
    if (digits.length === length) {
      submitCode(digits);
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData?.getData('text') || '';
    updateValue(pasted);
  };

  const isError = status === 'error';
  const isSuccess = status === 'success';
  const isVerifying = status === 'verifying';

  return (
    <div className={cn('w-full flex flex-col items-center gap-3', className)}>
      <label htmlFor={inputId} className="sr-only">
        {label}
      </label>

      <div
        className="relative w-full flex justify-center cursor-text"
        onClick={() => inputRef.current?.focus()}
      >
        <input
          ref={inputRef}
          id={inputId}
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern="\d*"
          maxLength={length}
          value={value}
          disabled={isVerifying || isSuccess}
          onChange={(e) => updateValue(e.target.value)}
          onPaste={handlePaste}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          aria-invalid={isError}
          aria-describedby={`${inputId}-status`}
          className="absolute inset-0 w-full h-full opacity-0 cursor-text disabled:cursor-default"
        />

        <motion.div
          animate={
            isError && !prefersReduced
              ? { x: [0, -8, 8, -5, 5, -2, 2, 0] }
              : { x: 0 }
          }
          transition={{ duration: 0.42, ease: 'easeInOut' }}
          className={cn(
            'flex items-center justify-center transition-all duration-200',
            isError
              ? 'gap-0 rounded-[12px] border-[1.5px] border-plum bg-plum/10 overflow-hidden'
              : 'gap-2 sm:gap-2.5'
          )}
        >
          {Array.from({ length }, (_, idx) => {
            const char = value[idx] || '';
            const isFilled = Boolean(char);
            const isActive = focused && idx === activeIndex && !isError && !isSuccess && !isVerifying;

            return (
              <div
                key={idx}
                className={cn(
                  'relative flex items-center justify-center w-11 h-14 sm:w-12 sm:h-14 select-none transition-colors duration-200',
                  isError
                    ? cn(
                        'bg-transparent',
                        idx > 0 && 'border-l border-plum/30'
                      )
                    : isSuccess
                      ? 'rounded-[12px] bg-mint border-2 border-plum'
                      : cn(
                          'rounded-[12px] bg-transparent',
                          isFilled
                            ? 'border border-plum/60'
                            : 'border border-plum/25'
                        )
                )}
              >
                {/* Sliding active slot focus ring */}
                {isActive && (
                  <motion.span
                    layoutId={indicatorId}
                    transition={
                      prefersReduced
                        ? { duration: 0 }
                        : { type: 'spring', stiffness: 420, damping: 32 }
                    }
                    className="pointer-events-none absolute -inset-[1px] rounded-[12px] border-2 border-plum"
                  />
                )}

                <AnimatePresence mode="wait" initial={false}>
                  {isSuccess ? (
                    <motion.span
                      key={`check-${idx}`}
                      initial={prefersReduced ? false : { scale: 0.5, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{
                        duration: prefersReduced ? 0 : 0.2,
                        delay: prefersReduced ? 0 : idx * 0.04,
                      }}
                      className="text-plum"
                    >
                      <Check className="w-5 h-5" strokeWidth={2.25} />
                    </motion.span>
                  ) : char ? (
                    <motion.span
                      key={`char-${idx}-${char}`}
                      initial={prefersReduced ? false : { y: 6, opacity: 0 }}
                      animate={
                        isVerifying && !prefersReduced
                          ? { y: 0, opacity: [1, 0.35, 1] }
                          : { y: 0, opacity: 1 }
                      }
                      exit={prefersReduced ? { opacity: 0 } : { y: -4, opacity: 0 }}
                      transition={
                        isVerifying && !prefersReduced
                          ? {
                              opacity: {
                                duration: 0.9,
                                repeat: Infinity,
                                delay: idx * 0.08,
                                ease: 'easeInOut',
                              },
                              y: { duration: 0.14 },
                            }
                          : { duration: prefersReduced ? 0 : 0.14 }
                      }
                      className="font-mono text-2xl font-semibold text-plum tabular-nums leading-none"
                    >
                      {char}
                    </motion.span>
                  ) : isActive ? (
                    <motion.span
                      key="caret"
                      aria-hidden="true"
                      animate={prefersReduced ? { opacity: 1 } : { opacity: [1, 0, 1] }}
                      transition={{ duration: 1, repeat: Infinity, ease: 'steps(1)' }}
                      className="w-[2px] h-6 bg-plum rounded-full"
                    />
                  ) : null}
                </AnimatePresence>
              </div>
            );
          })}
        </motion.div>
      </div>

      {/* Live status / feedback line */}
      <div
        id={`${inputId}-status`}
        role="status"
        aria-live="polite"
        className="min-h-[24px] flex items-center justify-center text-center"
      >
        <AnimatePresence mode="wait" initial={false}>
          {isVerifying && (
            <motion.p
              key="verifying"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="font-mono text-xs uppercase tracking-[0.08em] text-plum/70"
            >
              Verifying code...
            </motion.p>
          )}
          {isSuccess && (
            <motion.div
              key="success"
              initial={prefersReduced ? false : { opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="inline-flex items-center gap-2 text-body-sm font-semibold text-plum"
            >
              <span className="w-5 h-5 rounded-full bg-mint border border-plum flex items-center justify-center">
                <Check className="w-3 h-3 text-plum" strokeWidth={2.5} />
              </span>
              Verified
            </motion.div>
          )}
          {isError && (
            <motion.div
              key="error"
              initial={prefersReduced ? false : { opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="inline-flex items-center gap-1.5 text-body-xs font-semibold text-plum"
            >
              <AlertCircle className="w-4 h-4 shrink-0 text-plum" strokeWidth={1.75} />
              <span>{errorMessage}</span>
            </motion.div>
          )}
          {status === 'idle' && hintText && (
            <motion.p
              key="hint"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-body-xs text-plum/70"
            >
              {hintText}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
