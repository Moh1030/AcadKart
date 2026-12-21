import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BadgeCheck, Pause, Play, AlertCircle } from 'lucide-react';
import { useReducedMotion } from 'framer-motion';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import { useTestimonials } from '@/features/testimonials/hooks/useTestimonials';
import { fetchMyTestimonial } from '@/features/testimonials/services/testimonials.service';
import TestimonialModal from '@/features/testimonials/components/TestimonialModal';
import PremiumButton from '@/components/ui/PremiumButton';
import ScrollReveal from '@/components/reactbits/ScrollReveal/ScrollReveal';
import { formatTimeAgo } from '@/utils/format';

function RatingCircles({ rating }) {
  const score = Math.max(0, Math.min(5, Number(rating) || 0));
  return (
    <span
      className="inline-flex items-center gap-1"
      aria-label={`Rated ${score} out of 5`}
    >
      {[1, 2, 3, 4, 5].map((n) => (
        <span
          key={n}
          aria-hidden="true"
          className={`w-2 h-2 rounded-full ${
            n <= score
              ? 'bg-plum border border-plum'
              : 'bg-transparent border border-plum/25'
          }`}
        />
      ))}
    </span>
  );
}

function InitialsAvatar({ name }) {
  const initials = (name || 'S')
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();
  return (
    <span
      aria-hidden="true"
      className="w-9 h-9 rounded-full bg-mint border border-plum/25 flex items-center justify-center font-mono text-xs font-semibold text-plum shrink-0"
    >
      {initials}
    </span>
  );
}

function TestimonialBubble({ item, index, isClone = false }) {
  const isPlumCard = (index + 1) % 3 === 0;
  const rel = formatTimeAgo(item.createdAt);
  const timeText = rel === 'just now' ? rel : rel.endsWith('m') || rel.endsWith('h') || rel.endsWith('d') ? `${rel} ago` : rel;

  return (
    <li
      aria-hidden={isClone || undefined}
      className="list-none space-y-2.5 text-left"
    >
      <div
        className={`rounded-[20px] rounded-bl-[4px] p-5 transition-transform duration-200 ${
          isClone ? '' : '[@media(hover:hover)]:hover:-translate-y-[3px]'
        } ${
          isPlumCard
            ? 'bg-plum text-cream border border-plum'
            : 'bg-mint/30 text-plum border border-plum/25'
        }`}
      >
        <p className="font-sans text-[1rem] leading-[1.55] font-normal break-words">
          {item.text}
        </p>
      </div>

      {/* Sender row */}
      <div className="flex items-center gap-2.5 px-1">
        {item.avatarUrl ? (
          <img
            src={item.avatarUrl}
            alt=""
            className="w-9 h-9 rounded-full object-cover border border-plum/25 bg-mint shrink-0"
            loading="lazy"
          />
        ) : (
          <InitialsAvatar name={item.name} />
        )}
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1 min-w-0">
            <span className="font-sans text-sm font-semibold text-plum truncate">
              {item.name}
            </span>
            {item.verified && (
              <BadgeCheck className="w-3.5 h-3.5 text-plum shrink-0" strokeWidth={1.9} />
            )}
          </div>
          {item.college && (
            <p className="font-mono text-[0.75rem] text-plum/70 truncate leading-tight">
              {item.college}
            </p>
          )}
        </div>
      </div>

      {/* Footer metadata */}
      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 px-1 font-mono text-[0.7rem] uppercase tracking-[0.06em] text-plum/70">
        <span className="px-2 py-0.5 rounded-full border border-plum/60 text-plum leading-none">
          {item.role}
        </span>
        <span aria-hidden="true">·</span>
        <span>{timeText}</span>
        <span aria-hidden="true">·</span>
        <RatingCircles rating={item.rating} />
      </div>
    </li>
  );
}

function SkeletonBubble() {
  return (
    <div className="space-y-2.5">
      <div className="h-28 rounded-[20px] rounded-bl-[4px] animate-shimmer" />
      <div className="flex items-center gap-2.5 px-1">
        <div className="w-9 h-9 rounded-full animate-shimmer shrink-0" />
        <div className="space-y-1.5 flex-1">
          <div className="h-3 w-28 rounded animate-shimmer" />
          <div className="h-2.5 w-20 rounded animate-shimmer" />
        </div>
      </div>
    </div>
  );
}

export default function TestimonialsSection() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const prefersReduced = useReducedMotion();
  const sectionRef = useRef(null);

  const { items, count, loading, isPreview, reload } = useTestimonials();
  const [myTestimonial, setMyTestimonial] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  const [manualPaused, setManualPaused] = useState(false);
  const [hoverPaused, setHoverPaused] = useState(false);
  const [focusPaused, setFocusPaused] = useState(false);
  const [tabHidden, setTabHidden] = useState(
    typeof document !== 'undefined' ? document.visibilityState === 'hidden' : false
  );
  const [inView, setInView] = useState(true);

  useEffect(() => {
    if (!user?.id) {
      setMyTestimonial(null);
      return;
    }
    let cancelled = false;
    fetchMyTestimonial(user.id)
      .then((doc) => {
        if (!cancelled) setMyTestimonial(doc);
      })
      .catch(() => {
        if (!cancelled) setMyTestimonial(null);
      });
    return () => {
      cancelled = true;
    };
  }, [user?.id]);

  useEffect(() => {
    const onVis = () => setTabHidden(document.visibilityState === 'hidden');
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const obs = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setInView(entry.intersectionRatio >= 0.15);
      },
      { threshold: [0, 0.15, 1] }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const handleShareClick = () => {
    if (!user) {
      navigate('/login?redirectTo=%2F%23testimonials');
      return;
    }
    if (!user.verified) {
      showToast('Please verify your college ID to share a review.', 'info');
      navigate('/verify');
      return;
    }
    setModalOpen(true);
  };

  const showMarquee = !loading && items.length >= 3;
  const isPaused = manualPaused || hoverPaused || focusPaused || tabHidden || !inView;

  const colA = items.filter((_, i) => i % 2 === 0);
  const colB = items.filter((_, i) => i % 2 === 1);

  return (
    <section
      id="testimonials"
      ref={sectionRef}
      role="region"
      aria-label="Student testimonials"
      className="bg-cream border-t border-plum/15 section-pad"
    >
      <div className="page-container">
        {import.meta.env.DEV && isPreview && (
          <div className="mb-6 p-3 rounded-[10px] bg-plum text-cream flex items-center gap-2 font-mono text-xs uppercase tracking-[0.08em]">
            <AlertCircle className="w-4 h-4 shrink-0" strokeWidth={1.75} />
            SAMPLE DATA — not real reviews
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-4 space-y-4 text-left">
              <p className="eyebrow">from the quad</p>
              <h2
                className="font-display font-semibold text-plum"
                style={{
                  fontSize: 'clamp(1.75rem, 3.4vw, 3rem)',
                  lineHeight: 1.08,
                  letterSpacing: '-0.03em',
                }}
              >
                students vouch for students
              </h2>
            </div>
            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-5">
              {[0, 1, 2, 3].map((n) => (
                <SkeletonBubble key={n} />
              ))}
            </div>
          </div>
        ) : !showMarquee ? (
          <div className="bg-mint/25 border border-plum/25 rounded-[16px] p-8 sm:p-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6 text-left">
            <div className="space-y-2 max-w-xl">
              <p className="eyebrow">from the quad</p>
              <h2
                className="font-display font-semibold text-plum"
                style={{
                  fontSize: 'clamp(1.75rem, 3vw, 2.5rem)',
                  lineHeight: 1.08,
                  letterSpacing: '-0.03em',
                }}
              >
                students vouch for students
              </h2>
              <p className="text-body-sm text-plum/75">
                Be the first to share your story
              </p>
            </div>
            <PremiumButton onClick={handleShareClick} size="sm">
              {myTestimonial ? 'Edit your review' : 'Share your experience'}
            </PremiumButton>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Left sticky column */}
            <div
              className="lg:col-span-4 text-left space-y-5 lg:sticky"
              style={{ top: 'calc(var(--header-h) + 2rem)' }}
            >
              <ScrollReveal>
                <div className="space-y-3">
                  <p className="eyebrow">from the quad</p>
                  <h2
                    className="font-display font-semibold text-plum"
                    style={{
                      fontSize: 'clamp(1.75rem, 3.4vw, 3rem)',
                      lineHeight: 1.08,
                      letterSpacing: '-0.03em',
                    }}
                  >
                    students vouch for students
                  </h2>
                  <p className="text-body-sm text-plum/75 leading-relaxed max-w-[34ch]">
                    Real notes from verified students who bought, sold, or rented gear on campus.
                  </p>
                  {count >= 3 && (
                    <p className="font-mono text-xs uppercase tracking-[0.08em] text-plum pt-1">
                      {count} students shared their story
                    </p>
                  )}
                </div>
              </ScrollReveal>

              <div className="flex items-center gap-3 pt-1">
                <PremiumButton onClick={handleShareClick} size="sm">
                  {myTestimonial ? 'Edit your review' : 'Share your experience'}
                </PremiumButton>
                {!prefersReduced && (
                  <button
                    type="button"
                    aria-label={manualPaused ? 'Play testimonial scroll' : 'Pause testimonial scroll'}
                    aria-pressed={manualPaused}
                    onClick={() => setManualPaused((p) => !p)}
                    className="hidden lg:inline-flex btn-icon shrink-0"
                  >
                    {manualPaused ? (
                      <Play className="w-4 h-4" strokeWidth={1.75} />
                    ) : (
                      <Pause className="w-4 h-4" strokeWidth={1.75} />
                    )}
                  </button>
                )}
              </div>
            </div>

            {/* Right 8 cols */}
            <div
              className="lg:col-span-8 min-w-0"
              onMouseEnter={() => setHoverPaused(true)}
              onMouseLeave={() => setHoverPaused(false)}
              onFocusCapture={() => setFocusPaused(true)}
              onBlurCapture={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget)) {
                  setFocusPaused(false);
                }
              }}
            >
              {prefersReduced ? (
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-6 p-0 m-0">
                  {items.slice(0, 6).map((item, idx) => (
                    <TestimonialBubble key={item.id} item={item} index={idx} />
                  ))}
                </ul>
              ) : (
                <>
                  {/* Desktop: two counter-scrolling masked columns */}
                  <div
                    className="hidden lg:grid grid-cols-2 gap-6 overflow-hidden"
                    style={{
                      height: 'clamp(28rem, 72svh, 42rem)',
                      maskImage:
                        'linear-gradient(to bottom, transparent, rgb(89 60 143) 12%, rgb(89 60 143) 88%, transparent)',
                      WebkitMaskImage:
                        'linear-gradient(to bottom, transparent, rgb(89 60 143) 12%, rgb(89 60 143) 88%, transparent)',
                    }}
                  >
                    {/* Column A — scrolls up */}
                    <div className="overflow-hidden">
                      <ul
                        className={`testimonial-marquee-up flex flex-col gap-6 p-0 m-0 ${
                          isPaused ? 'is-paused' : ''
                        }`}
                      >
                        {colA.map((item, idx) => (
                          <TestimonialBubble key={`a-${item.id}`} item={item} index={idx * 2} />
                        ))}
                        {colA.map((item, idx) => (
                          <TestimonialBubble
                            key={`a-dup-${item.id}`}
                            item={item}
                            index={idx * 2}
                            isClone
                          />
                        ))}
                      </ul>
                    </div>

                    {/* Column B — scrolls down, offset by half a card */}
                    <div className="overflow-hidden pt-16">
                      <ul
                        className={`testimonial-marquee-down flex flex-col gap-6 p-0 m-0 ${
                          isPaused ? 'is-paused' : ''
                        }`}
                      >
                        {colB.map((item, idx) => (
                          <TestimonialBubble key={`b-${item.id}`} item={item} index={idx * 2 + 1} />
                        ))}
                        {colB.map((item, idx) => (
                          <TestimonialBubble
                            key={`b-dup-${item.id}`}
                            item={item}
                            index={idx * 2 + 1}
                            isClone
                          />
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Tablet / mobile: horizontal snap-scroll row (no auto-motion) */}
                  <ul className="lg:hidden flex gap-3 overflow-x-auto snap-x snap-mandatory no-scrollbar pb-2 p-0 m-0">
                    {items.map((item, idx) => (
                      <div key={`m-${item.id}`} className="w-[82vw] max-w-[22rem] shrink-0 snap-start">
                        <TestimonialBubble item={item} index={idx} />
                      </div>
                    ))}
                  </ul>
                </>
              )}
            </div>
          </div>
        )}
      </div>

      {user && (
        <TestimonialModal
          open={modalOpen}
          onClose={() => setModalOpen(false)}
          user={user}
          existing={myTestimonial}
          onSaved={(doc) => {
            setMyTestimonial(doc);
            reload();
          }}
          onDeleted={() => {
            setMyTestimonial(null);
            reload();
          }}
        />
      )}
    </section>
  );
}
