import { useEffect, useRef, useState } from 'react';
import { getStates, getCities, searchColleges, cleanCollegeName } from '@/utils/colleges';

/**
 * Reusable State -> City -> College picker using the static /data/colleges.json dataset.
 * Styled strictly with existing palette tokens (plum, mint, cream) and .input-base / .surface-floating.
 */
export default function CollegeAreaPicker({
  stateValue = '',
  cityValue = '',
  collegeValue = '',
  onChange,
  compact = false,
}) {
  const [states, setStates] = useState([]);
  const [cities, setCities] = useState([]);
  const [results, setResults] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [activeOption, setActiveOption] = useState(-1);
  const reqRef = useRef(0);
  const debounceRef = useRef(null);

  useEffect(() => {
    getStates().then(setStates).catch(() => {});
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

  useEffect(() => {
    if (!stateValue) {
      setCities([]);
      return;
    }
    let cancelled = false;
    getCities(stateValue)
      .then((list) => {
        if (!cancelled) setCities(list);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [stateValue]);

  const emit = (next) => {
    onChange?.({
      collegeState: next.collegeState ?? stateValue,
      collegeCity: next.collegeCity ?? cityValue,
      college: next.college ?? collegeValue,
    });
  };

  const handleStateChange = async (val) => {
    setResults([]);
    setShowDropdown(false);
    setActiveOption(-1);
    emit({ collegeState: val, collegeCity: '', college: '' });
  };

  const handleCityChange = (val) => {
    setResults([]);
    setShowDropdown(false);
    setActiveOption(-1);
    emit({ collegeCity: val, college: '' });
  };

  const selectCollege = (name) => {
    emit({ college: cleanCollegeName(name) });
    setShowDropdown(false);
    setActiveOption(-1);
  };

  const handleCollegeInput = (term) => {
    emit({ college: term });
    setActiveOption(-1);
    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (!stateValue || !cityValue || !term.trim()) {
      reqRef.current += 1;
      setResults([]);
      return;
    }

    setShowDropdown(true);
    const reqId = ++reqRef.current;
    debounceRef.current = setTimeout(async () => {
      const list = await searchColleges(stateValue, cityValue, term, 8);
      if (reqRef.current === reqId) setResults(list);
    }, 120);
  };

  const handleKeyDown = (e) => {
    if (!showDropdown && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      setShowDropdown(true);
      return;
    }
    const total = results.length + (collegeValue.trim() ? 1 : 0);
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (total > 0) setActiveOption((prev) => (prev + 1) % total);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (total > 0) setActiveOption((prev) => (prev <= 0 ? total - 1 : prev - 1));
    } else if (e.key === 'Enter' && showDropdown && activeOption >= 0) {
      e.preventDefault();
      selectCollege(activeOption < results.length ? results[activeOption] : collegeValue);
    } else if (e.key === 'Escape' || e.key === 'Tab') {
      setShowDropdown(false);
      setActiveOption(-1);
    }
  };

  const inputPad = compact ? '!py-2 text-xs' : '!py-2';

  return (
    <div className="space-y-2.5 text-left">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <div>
          <label className="text-body-xs font-semibold text-plum/80 mb-1 block">
            State
          </label>
          <select
            value={stateValue}
            onChange={(e) => handleStateChange(e.target.value)}
            aria-label="College state"
            className={`input-base ${inputPad}`}
          >
            <option value="">Select state</option>
            {states.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="text-body-xs font-semibold text-plum/80 mb-1 block">
            City
          </label>
          <select
            value={cityValue}
            onChange={(e) => handleCityChange(e.target.value)}
            disabled={!stateValue}
            aria-label="College city"
            className={`input-base ${inputPad} disabled:opacity-50`}
          >
            <option value="">Select city</option>
            {cities.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="relative">
        <label className="text-body-xs font-semibold text-plum/80 mb-1 block">
          College / University
        </label>
        <input
          type="text"
          role="combobox"
          aria-expanded={showDropdown && Boolean(collegeValue.trim())}
          aria-autocomplete="list"
          autoComplete="off"
          value={collegeValue}
          onChange={(e) => handleCollegeInput(e.target.value)}
          onFocus={() => {
            if (stateValue && cityValue && collegeValue.trim()) setShowDropdown(true);
          }}
          onBlur={() => {
            setShowDropdown(false);
            setActiveOption(-1);
          }}
          onKeyDown={handleKeyDown}
          disabled={!stateValue || !cityValue}
          placeholder={stateValue && cityValue ? 'Type college name (e.g. IEM, IIT Patna)' : 'Select state & city first'}
          className={`input-base ${inputPad} disabled:opacity-50`}
        />

        {showDropdown && stateValue && cityValue && collegeValue.trim() && (
          <ul
            role="listbox"
            className="absolute left-0 right-0 mt-1.5 max-h-52 overflow-y-auto surface-floating z-[var(--z-dropdown)] p-1 list-none m-0"
          >
            {results.map((col, idx) => (
              <li
                key={col}
                role="option"
                aria-selected={activeOption === idx}
                onMouseDown={(e) => {
                  e.preventDefault();
                  selectCollege(col);
                }}
                className={`min-h-[40px] px-3 py-2 flex items-center text-body-xs font-medium text-plum rounded-[10px] cursor-pointer transition-colors ${
                  activeOption === idx ? 'bg-mint/40' : 'hover:bg-mint/25'
                }`}
              >
                {col}
              </li>
            ))}
            <li
              role="option"
              aria-selected={activeOption === results.length}
              onMouseDown={(e) => {
                e.preventDefault();
                selectCollege(collegeValue);
              }}
              className={`min-h-[40px] px-3 py-2 flex items-center text-body-xs font-semibold text-plum rounded-[10px] cursor-pointer border-t border-plum/15 mt-1 pt-2 transition-colors ${
                activeOption === results.length ? 'bg-mint/40' : 'hover:bg-mint/25'
              }`}
            >
              I can&apos;t find my college — use what I typed
            </li>
          </ul>
        )}
      </div>
    </div>
  );
}
