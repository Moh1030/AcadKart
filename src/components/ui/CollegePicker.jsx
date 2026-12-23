import { useEffect, useId, useRef, useState } from 'react';
import { School } from 'lucide-react';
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

/**
 * Shared State / City / College picker backed by /data/state-city-index.json & /data/colleges.json.
 * Used on SignUp, the "Confirm your college" modal, and Profile edit.
 */
export default function CollegePicker({
  value = { state: '', city: '', college: '' },
  onChange,
  onSelectCollege,
  collegeInputRef,
  disabled = false,
  required = false,
}) {
  const stateVal = value?.state || '';
  const cityVal = value?.city || '';
  const collegeVal = value?.college || '';

  const uid = useId();
  const inputId = `${uid}-college`;
  const listboxId = `${uid}-college-listbox`;

  const [states, setStates] = useState([]);
  const [cities, setCities] = useState([]);
  const [loadError, setLoadError] = useState('');
  const [collegesList, setCollegesList] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [activeOption, setActiveOption] = useState(-1);

  const searchReqRef = useRef(0);
  const debounceRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    getStates()
      .then((list) => {
        if (!cancelled) {
          setStates(list);
          setLoadError('');
        }
      })
      .catch(() => {
        if (!cancelled) {
          setLoadError('Could not load college list. Please refresh the page.');
        }
      });

    return () => {
      cancelled = true;
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

  useEffect(() => {
    if (!stateVal) {
      setCities([]);
      return;
    }
    let cancelled = false;
    getCities(stateVal)
      .then((list) => {
        if (!cancelled) setCities(list);
      })
      .catch(() => {
        if (!cancelled) setCities([]);
      });
    return () => {
      cancelled = true;
    };
  }, [stateVal]);

  const handleStateChange = async (nextState) => {
    setCollegesList([]);
    setShowDropdown(false);
    setActiveOption(-1);
    onChange?.({ state: nextState, city: '', college: '' });
    if (nextState) {
      try {
        const list = await getCities(nextState);
        setCities(list);
      } catch {
        setCities([]);
      }
    } else {
      setCities([]);
    }
  };

  const handleCityChange = (nextCity) => {
    setCollegesList([]);
    setShowDropdown(false);
    setActiveOption(-1);
    onChange?.({ state: stateVal, city: nextCity, college: '' });
  };

  const selectCollege = (selectedName) => {
    const cleaned = cleanCollegeName(selectedName);
    onChange?.({ state: stateVal, city: cityVal, college: cleaned });
    setShowDropdown(false);
    setActiveOption(-1);
    onSelectCollege?.(cleaned);
  };

  const handleCollegeSearch = (term) => {
    onChange?.({ state: stateVal, city: cityVal, college: term });
    setActiveOption(-1);
    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (!stateVal || !cityVal || !term.trim()) {
      searchReqRef.current += 1;
      setCollegesList([]);
      return;
    }

    setShowDropdown(true);
    const reqId = ++searchReqRef.current;
    debounceRef.current = setTimeout(async () => {
      try {
        const results = await searchColleges(stateVal, cityVal, term, 8);
        if (searchReqRef.current === reqId) {
          setCollegesList(results);
        }
      } catch {
        if (searchReqRef.current === reqId) {
          setCollegesList([]);
        }
      }
    }, 120);
  };

  const handleCollegeKeyDown = (e) => {
    if (!showDropdown && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      setShowDropdown(true);
      return;
    }
    const totalOptions = collegesList.length + (collegeVal.trim() ? 1 : 0);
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
        selectCollege(collegeVal);
      }
    } else if (e.key === 'Escape' || e.key === 'Tab') {
      setShowDropdown(false);
      setActiveOption(-1);
    }
  };

  return (
    <div className="space-y-4 text-left">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor={`${uid}-state`} className="text-body-sm font-medium text-plum mb-1.5 block">
            State {required && <span className="text-plum">*</span>}
          </label>
          <select
            id={`${uid}-state`}
            value={stateVal}
            onChange={(e) => handleStateChange(e.target.value)}
            className="input-base disabled:opacity-50"
            disabled={disabled}
            required={required}
          >
            <option value="" disabled>
              Select state
            </option>
            {states.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor={`${uid}-city`} className="text-body-sm font-medium text-plum mb-1.5 block">
            City {required && <span className="text-plum">*</span>}
          </label>
          <select
            id={`${uid}-city`}
            value={cityVal}
            onChange={(e) => handleCityChange(e.target.value)}
            className="input-base disabled:opacity-50"
            disabled={disabled || !stateVal}
            required={required}
          >
            <option value="" disabled>
              Select city
            </option>
            {cities.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="relative z-20">
        <label htmlFor={inputId} className="text-body-sm font-medium text-plum mb-1.5 block">
          College / University {required && <span className="text-plum">*</span>}
        </label>
        <div className="relative">
          <School className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-plum/60 pointer-events-none" strokeWidth={1.75} />
          <input
            ref={collegeInputRef}
            id={inputId}
            role="combobox"
            aria-expanded={showDropdown && Boolean(collegeVal.trim())}
            aria-controls={listboxId}
            aria-activedescendant={activeOption >= 0 ? `${uid}-opt-${activeOption}` : undefined}
            aria-autocomplete="list"
            autoComplete="off"
            value={collegeVal}
            onChange={(e) => handleCollegeSearch(e.target.value)}
            onFocus={() => {
              if (stateVal && cityVal && collegeVal.trim()) setShowDropdown(true);
            }}
            onBlur={() => {
              setShowDropdown(false);
              setActiveOption(-1);
            }}
            onKeyDown={handleCollegeKeyDown}
            placeholder={stateVal && cityVal ? 'e.g., IEM or MNIT Jaipur' : 'Select state & city first'}
            className="input-base !pl-10 disabled:opacity-50"
            disabled={disabled || !stateVal || !cityVal}
            required={required}
          />
        </div>

        {showDropdown && stateVal && cityVal && collegeVal.trim() && (
          <ul
            id={listboxId}
            role="listbox"
            className="absolute left-0 right-0 mt-1.5 max-h-60 overflow-y-auto surface-floating z-[var(--z-dropdown)] text-left p-1 list-none m-0"
          >
            {collegesList.map((col, idx) => (
              <li
                key={col}
                id={`${uid}-opt-${idx}`}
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
                <span className="leading-snug">{highlightMatch(col, collegeVal)}</span>
              </li>
            ))}
            <li
              id={`${uid}-opt-${collegesList.length}`}
              role="option"
              aria-selected={activeOption === collegesList.length}
              onMouseDown={(e) => {
                e.preventDefault();
                selectCollege(collegeVal);
              }}
              className={`min-h-[44px] px-3 py-2 flex items-center text-body-xs font-semibold text-plum rounded-[10px] cursor-pointer border-t border-plum/15 mt-1 pt-2 transition-colors ${
                activeOption === collegesList.length ? 'bg-mint/40' : 'hover:bg-mint/25'
              }`}
            >
              I can&apos;t find my college, use what I typed
            </li>
          </ul>
        )}
      </div>

      {loadError && (
        <p className="text-body-xs text-plum font-medium" role="alert">
          {loadError}
        </p>
      )}
    </div>
  );
}
