import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { gsap } from 'gsap';

const PillNav = ({
  items = [],
  activeHref,
  className = '',
  ease = 'power3.easeOut',
  baseColor = 'rgb(var(--plum))',
  pillColor = 'rgb(var(--cream))',
  hoveredPillTextColor = 'rgb(var(--cream))',
  pillTextColor = 'rgb(var(--plum))',
  initialLoadAnimation = false,
}) => {
  const circleRefs = useRef([]);
  const tlRefs = useRef([]);
  const activeTweenRefs = useRef([]);
  const navItemsRef = useRef(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const layout = () => {
      circleRefs.current.forEach((circle) => {
        if (!circle?.parentElement) return;

        const pill = circle.parentElement;
        const rect = pill.getBoundingClientRect();
        const { width: w, height: h } = rect;
        if (w === 0 || h === 0) return;

        const R = ((w * w) / 4 + h * h) / (2 * h);
        const D = Math.ceil(2 * R) + 2;
        const delta = Math.ceil(R - Math.sqrt(Math.max(0, R * R - (w * w) / 4))) + 1;
        const originY = D - delta;

        circle.style.width = `${D}px`;
        circle.style.height = `${D}px`;
        circle.style.bottom = `-${delta}px`;

        gsap.set(circle, {
          xPercent: -50,
          scale: 0,
          transformOrigin: `50% ${originY}px`,
        });

        const label = pill.querySelector('.pill-label');
        const hoverLabel = pill.querySelector('.pill-label-hover');

        if (label) gsap.set(label, { y: 0 });
        if (hoverLabel) gsap.set(hoverLabel, { y: h + 12, opacity: 0 });

        const index = circleRefs.current.indexOf(circle);
        if (index === -1) return;

        tlRefs.current[index]?.kill();
        if (prefersReduced) return;

        const tl = gsap.timeline({ paused: true });
        tl.to(circle, { scale: 1.2, xPercent: -50, duration: 2, ease, overwrite: 'auto' }, 0);
        if (label) {
          tl.to(label, { y: -(h + 8), duration: 2, ease, overwrite: 'auto' }, 0);
        }
        if (hoverLabel) {
          gsap.set(hoverLabel, { y: Math.ceil(h + 100), opacity: 0 });
          tl.to(hoverLabel, { y: 0, opacity: 1, duration: 2, ease, overwrite: 'auto' }, 0);
        }
        tlRefs.current[index] = tl;
      });
    };

    layout();
    window.addEventListener('resize', layout);
    if (document.fonts?.ready) {
      document.fonts.ready.then(layout).catch(() => {});
    }

    if (initialLoadAnimation && !prefersReduced && navItemsRef.current) {
      gsap.fromTo(
        navItemsRef.current,
        { opacity: 0, y: -4 },
        { opacity: 1, y: 0, duration: 0.4, ease }
      );
    }

    return () => window.removeEventListener('resize', layout);
  }, [items, ease, initialLoadAnimation]);

  const handleEnter = (i) => {
    const tl = tlRefs.current[i];
    if (!tl) return;
    activeTweenRefs.current[i]?.kill();
    activeTweenRefs.current[i] = tl.tweenTo(tl.duration(), {
      duration: 0.28,
      ease,
      overwrite: 'auto',
    });
  };

  const handleLeave = (i) => {
    const tl = tlRefs.current[i];
    if (!tl) return;
    activeTweenRefs.current[i]?.kill();
    activeTweenRefs.current[i] = tl.tweenTo(0, {
      duration: 0.18,
      ease,
      overwrite: 'auto',
    });
  };

  const cssVars = {
    '--base': baseColor,
    '--pill-bg': pillColor,
    '--hover-text': hoveredPillTextColor,
    '--pill-text': pillTextColor,
    '--nav-h': '38px',
    '--pill-pad-x': '14px',
    '--pill-gap': '3px',
  };

  return (
    <nav aria-label="Primary navigation" className={`hidden lg:flex items-center shrink-0 ${className}`} style={cssVars}>
      <div
        ref={navItemsRef}
        className="relative flex items-center rounded-full border-[1.5px] border-ink"
        style={{
          height: 'var(--nav-h)',
          background: 'var(--base)',
        }}
      >
        <ul
          role="menubar"
          className="list-none flex items-stretch m-0 p-[3px] h-full"
          style={{ gap: 'var(--pill-gap)' }}
        >
          {items.map((item, i) => {
            const isActive = activeHref === item.href;
            const pillStyle = {
              background: isActive ? 'var(--pill-bg)' : 'transparent',
              color: isActive ? 'var(--pill-text)' : 'var(--hover-text)',
              paddingLeft: 'var(--pill-pad-x)',
              paddingRight: 'var(--pill-pad-x)',
            };

            return (
              <li key={item.href} role="none" className="flex h-full">
                <Link
                  role="menuitem"
                  to={item.href}
                  className="relative overflow-hidden inline-flex items-center justify-center h-full no-underline rounded-full box-border font-mono text-[11px] font-medium uppercase tracking-[0.08em] whitespace-nowrap cursor-pointer"
                  style={pillStyle}
                  aria-current={isActive ? 'page' : undefined}
                  aria-label={item.ariaLabel || item.label}
                  onMouseEnter={() => !isActive && handleEnter(i)}
                  onMouseLeave={() => !isActive && handleLeave(i)}
                >
                  <span
                    className="hover-circle absolute left-1/2 bottom-0 rounded-full z-[1] block pointer-events-none"
                    style={{
                      background: 'rgb(var(--mint))',
                      willChange: 'transform',
                    }}
                    aria-hidden="true"
                    ref={(el) => {
                      circleRefs.current[i] = el;
                    }}
                  />
                  <span className="label-stack relative inline-block leading-[1] z-[2]">
                    <span className="pill-label relative z-[2] inline-block leading-[1]">
                      {item.label}
                    </span>
                    <span
                      className="pill-label-hover absolute left-0 top-0 z-[3] inline-block"
                      style={{ color: 'rgb(var(--plum))' }}
                      aria-hidden="true"
                    >
                      {item.label}
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
};

export default PillNav;
