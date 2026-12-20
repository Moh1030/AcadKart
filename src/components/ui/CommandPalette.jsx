import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Plus,
  MessageCircle,
  Heart,
  Calendar,
  FileText,
  Moon,
  Sun,
  ArrowRight,
  X,
} from 'lucide-react';
import { useListings } from '@/features/listings/hooks/useListings';
import { formatPrice } from '@/utils/format';

function toggleDocumentTheme() {
  const current = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  const next = current === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  try {
    localStorage.setItem('acadkart-theme', next);
  } catch {
    // ignore storage errors
  }
  return next;
}

export default function CommandPalette({ open, onClose }) {
  const navigate = useNavigate();
  const { listings } = useListings();
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef(null);
  const dialogRef = useRef(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIndex(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  const isDark =
    typeof document !== 'undefined' &&
    document.documentElement.getAttribute('data-theme') === 'dark';

  const quickActions = useMemo(
    () => [
      { id: 'act-sell', label: 'Post an Ad', hint: '/sell', icon: Plus, run: () => navigate('/sell') },
      { id: 'act-chat', label: 'Open Chat', hint: '/chat', icon: MessageCircle, run: () => navigate('/chat') },
      { id: 'act-wish', label: 'My Wishlist', hint: '/wishlist', icon: Heart, run: () => navigate('/wishlist') },
      { id: 'act-events', label: 'Campus Events', hint: '/events', icon: Calendar, run: () => navigate('/events') },
      { id: 'act-req', label: 'Item Requests', hint: '/requirements', icon: FileText, run: () => navigate('/requirements') },
      {
        id: 'act-theme',
        label: isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode',
        hint: 'Theme',
        icon: isDark ? Sun : Moon,
        run: () => toggleDocumentTheme(),
      },
    ],
    [navigate, isDark]
  );

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const matchedListings = q
      ? listings
          .filter(
            (l) =>
              (l.title || '').toLowerCase().includes(q) ||
              (l.category || '').toLowerCase().includes(q)
          )
          .slice(0, 6)
          .map((l) => ({
            id: `list-${l.id}`,
            label: l.title,
            hint: formatPrice(l.price),
            icon: Search,
            run: () => navigate(`/listing/${l.id}`),
          }))
      : [];

    const matchedActions = q
      ? quickActions.filter((a) => a.label.toLowerCase().includes(q))
      : quickActions;

    return [...matchedListings, ...matchedActions];
  }, [query, listings, quickActions, navigate]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((i) => (results.length ? (i + 1) % results.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((i) => (results.length ? (i - 1 + results.length) % results.length : 0));
      } else if (e.key === 'Enter' && results[activeIndex]) {
        e.preventDefault();
        results[activeIndex].run();
        onClose();
      } else if (e.key === 'Tab' && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll(
          'button, input, [href], [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, results, activeIndex, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[80] flex items-start justify-center pt-[12vh] px-4"
      role="dialog"
      aria-modal="true"
      aria-label="Quick search and commands"
    >
      <div className="absolute inset-0 bg-plum/60" onClick={onClose} />
      <div
        ref={dialogRef}
        className="relative z-10 w-full max-w-lg bg-bg border-[1.5px] border-ink rounded-[14px] shadow-hard-lg overflow-hidden text-left"
      >
        <div className="flex items-center gap-2.5 px-4 py-3 border-b-[1.5px] border-dashed border-ink/30">
          <Search className="w-4 h-4 text-ink/65 shrink-0" strokeWidth={1.75} />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search listings or jump to a page..."
            className="flex-1 bg-transparent text-ink text-body-sm outline-none placeholder:text-ink/50"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close command palette"
            className="p-1 rounded-md text-ink/65 hover:text-ink hover:bg-mint/35"
          >
            <X className="w-4 h-4" strokeWidth={1.75} />
          </button>
        </div>

        <ul className="max-h-80 overflow-y-auto p-2 space-y-1">
          {results.length === 0 ? (
            <li className="py-8 text-center font-mono text-xs uppercase tracking-wider text-ink/60">
              No matching listings or commands
            </li>
          ) : (
            results.map((item, idx) => {
              const Icon = item.icon;
              const selected = idx === activeIndex;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => {
                      item.run();
                      onClose();
                    }}
                    className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg text-left transition-colors ${
                      selected
                        ? 'bg-mint text-plum border border-plum font-semibold'
                        : 'text-ink border border-transparent hover:bg-mint/30'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Icon className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                      <span className="text-body-sm truncate">{item.label}</span>
                    </span>
                    <span className="flex items-center gap-1.5 font-mono text-[11px] opacity-75 shrink-0">
                      {item.hint}
                      <ArrowRight className="w-3 h-3" strokeWidth={1.75} />
                    </span>
                  </button>
                </li>
              );
            })
          )}
        </ul>

        <div className="px-4 py-2 border-t-[1.5px] border-dashed border-ink/25 flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-ink/60">
          <span>↑↓ Navigate · Enter Select</span>
          <span>Esc Close</span>
        </div>
      </div>
    </div>
  );
}
