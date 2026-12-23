import { useEffect, useRef, useState } from 'react';
import { MapPin, LocateFixed, GraduationCap, RotateCcw, X } from 'lucide-react';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import { getStates, getCities, searchColleges } from '@/utils/colleges';
import {
  loadAkLocation,
  saveAkLocation,
  clearAkLocation,
  forwardGeocodeCollege,
  reverseGeocodeLandmark,
  shortenCollegeLabel,
} from '@/utils/landmark';

// Location data © OpenStreetMap contributors

export default function LocationBadge() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [savedLoc, setSavedLoc] = useState(loadAkLocation);
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState('menu'); // 'menu' | 'college'
  const [detecting, setDetecting] = useState(false);

  // College picker state (reuses static /data/colleges.json helpers from SignUp)
  const [states, setStates] = useState([]);
  const [cities, setCities] = useState([]);
  const [stateName, setStateName] = useState('');
  const [cityName, setCityName] = useState('');
  const [collegeQuery, setCollegeQuery] = useState('');
  const [collegeResults, setCollegeResults] = useState([]);
  const [savingCollege, setSavingCollege] = useState(false);

  const rootRef = useRef(null);

  // Keep synced with ak_location changes across components/tabs
  useEffect(() => {
    const sync = () => setSavedLoc(loadAkLocation());
    const openPicker = () => {
      setMode('college');
      setOpen(true);
    };
    window.addEventListener('ak-location-change', sync);
    window.addEventListener('storage', sync);
    window.addEventListener('ak-open-location-picker', openPicker);
    return () => {
      window.removeEventListener('ak-location-change', sync);
      window.removeEventListener('storage', sync);
      window.removeEventListener('ak-open-location-picker', openPicker);
    };
  }, []);

  // Close on Escape / outside click
  useEffect(() => {
    if (!open) return undefined;
    const onClick = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) {
        setOpen(false);
        setMode('menu');
      }
    };
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setOpen(false);
        setMode('menu');
      }
    };
    document.addEventListener('mousedown', onClick);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onClick);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  // Lazy-load state list only when college picker opens
  useEffect(() => {
    if (mode === 'college' && states.length === 0) {
      getStates().then(setStates).catch(() => {});
    }
  }, [mode, states.length]);

  const handleStateChange = async (val) => {
    setStateName(val);
    setCityName('');
    setCollegeQuery('');
    setCollegeResults([]);
    setCities(val ? await getCities(val) : []);
  };

  const handleCityChange = (val) => {
    setCityName(val);
    setCollegeQuery('');
    setCollegeResults([]);
  };

  const handleCollegeInput = async (val) => {
    setCollegeQuery(val);
    if (!stateName || !cityName || !val.trim()) {
      setCollegeResults([]);
      return;
    }
    const list = await searchColleges(stateName, cityName, val, 30);
    setCollegeResults(list);
  };

  const handleSelectCollege = async (fullName) => {
    setSavingCollege(true);
    const label = shortenCollegeLabel(fullName, cityName);
    const prev = loadAkLocation();
    const coords = await forwardGeocodeCollege(fullName, cityName);
    saveAkLocation({
      label,
      fullLabel: fullName,
      lat: coords ? coords.lat : prev?.lat ?? null,
      lng: coords ? coords.lng : prev?.lng ?? null,
      source: 'college',
    });
    setSavingCollege(false);
    setOpen(false);
    setMode('menu');
    showToast(`Campus set to ${label}`, 'success');
  };

  const handleUseGps = () => {
    if (!('geolocation' in navigator)) {
      showToast("Couldn't detect a landmark — choose your college instead", 'info');
      setMode('college');
      return;
    }
    setDetecting(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const result = await reverseGeocodeLandmark(pos.coords.latitude, pos.coords.longitude);
        setDetecting(false);
        if (result?.label) {
          saveAkLocation(result);
          setOpen(false);
          setMode('menu');
          showToast(`Location set to ${result.label}`, 'success');
        } else {
          showToast("Couldn't detect a landmark — choose your college instead", 'info');
          setMode('college');
        }
      },
      () => {
        setDetecting(false);
        showToast("Couldn't detect a landmark — choose your college instead", 'info');
        setMode('college');
      },
      { enableHighAccuracy: false, maximumAge: 60000, timeout: 7000 }
    );
  };

  const handleReset = () => {
    clearAkLocation();
    setOpen(false);
    setMode('menu');
    showToast('Location reset', 'info');
  };

  // Strict priority order:
  // 1. Manually chosen college (ak_location source === 'college')
  // 2. GPS landmark (ak_location source === 'gps')
  // 3. Profile college (user?.college)
  // 4. Fallback prompt
  const displayLabel =
    savedLoc?.source === 'college'
      ? savedLoc.label
      : savedLoc?.source === 'gps'
      ? savedLoc.label
      : user?.college
      ? shortenCollegeLabel(user.college)
      : 'Set your campus';

  const fullTitle =
    savedLoc?.fullLabel || savedLoc?.label || user?.college || 'Set your campus';

  const panelBody = (
    <div className="space-y-2 text-left">
      {mode === 'menu' ? (
        <>
          <button
            type="button"
            disabled={detecting}
            onClick={handleUseGps}
            className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-[10px] text-sm font-medium text-plum hover:bg-mint/40 transition-colors disabled:opacity-60"
          >
            <LocateFixed className="w-4 h-4 shrink-0" strokeWidth={1.75} />
            <span>{detecting ? 'Detecting landmark...' : 'Use my current location'}</span>
          </button>
          <button
            type="button"
            onClick={() => setMode('college')}
            className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-[10px] text-sm font-medium text-plum hover:bg-mint/40 transition-colors"
          >
            <GraduationCap className="w-4 h-4 shrink-0" strokeWidth={1.75} />
            <span>Choose my college</span>
          </button>
          {savedLoc && (
            <button
              type="button"
              onClick={handleReset}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-[10px] text-sm font-medium text-plum/75 hover:bg-mint/30 transition-colors border-t border-plum/15 mt-1 pt-2.5"
            >
              <RotateCcw className="w-4 h-4 shrink-0" strokeWidth={1.75} />
              <span>Reset</span>
            </button>
          )}
        </>
      ) : (
        <div className="space-y-2.5 p-1">
          <div className="flex items-center justify-between">
            <span className="eyebrow text-[10px]">Choose your college</span>
            <button
              type="button"
              onClick={() => setMode('menu')}
              className="text-xs font-medium text-plum/70 hover:text-plum"
            >
              Back
            </button>
          </div>
          <select
            value={stateName}
            onChange={(e) => handleStateChange(e.target.value)}
            aria-label="State"
            className="input-base !py-2 text-xs"
          >
            <option value="">Select state</option>
            {states.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          <select
            value={cityName}
            onChange={(e) => handleCityChange(e.target.value)}
            disabled={!stateName}
            aria-label="City"
            className="input-base !py-2 text-xs disabled:opacity-50"
          >
            <option value="">Select city</option>
            {cities.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <input
            type="text"
            value={collegeQuery}
            onChange={(e) => handleCollegeInput(e.target.value)}
            disabled={!cityName || savingCollege}
            placeholder={cityName ? 'Type college name...' : 'Select state & city first'}
            aria-label="Search college name"
            className="input-base !py-2 text-xs disabled:opacity-50"
          />
          {collegeResults.length > 0 && (
            <div className="max-h-44 overflow-y-auto border border-plum/20 rounded-[10px] divide-y divide-plum/10">
              {collegeResults.map((col) => (
                <button
                  key={col}
                  type="button"
                  disabled={savingCollege}
                  onClick={() => handleSelectCollege(col)}
                  className="w-full text-left px-3 py-2 text-xs font-medium text-plum hover:bg-mint/40 transition-colors"
                >
                  {col}
                </button>
              ))}
            </div>
          )}
          <p className="font-mono text-[10px] text-plum/60 pt-1">
            Location data © OpenStreetMap contributors
          </p>
        </div>
      )}
    </div>
  );

  return (
    <div ref={rootRef} className="relative min-w-0">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="dialog"
        aria-expanded={open}
        title={fullTitle}
        className="flex items-center gap-1 min-w-0 min-h-[24px] py-1 max-w-[clamp(9rem,20vw,16rem)] text-left text-plum/85 hover:text-plum transition-colors rounded-[4px]"
      >
        <MapPin className="w-[14px] h-[14px] text-plum shrink-0" strokeWidth={1.75} />
        <span className="font-sans font-medium text-[0.75rem] leading-tight truncate">
          {displayLabel}
        </span>
      </button>

      {/* Desktop popover anchored under logo block */}
      {open && (
        <>
          <div className="hidden md:block absolute left-0 top-[calc(100%+10px)] z-[var(--z-dropdown)] w-72 surface-floating p-3">
            {panelBody}
          </div>

          {/* Mobile bottom sheet */}
          <div className="md:hidden fixed inset-0 z-[var(--z-modal)] flex items-end" role="dialog" aria-modal="true" aria-label="Choose location">
            <div className="absolute inset-0 bg-plum/40" onClick={() => { setOpen(false); setMode('menu'); }} />
            <div className="relative z-10 w-full bg-cream border-t border-plum/20 rounded-t-[16px] p-5 pb-8">
              <div className="flex items-center justify-between mb-3 pb-2 border-b border-plum/15">
                <span className="font-display text-lg font-semibold text-plum">Your campus</span>
                <button
                  type="button"
                  aria-label="Close location picker"
                  onClick={() => { setOpen(false); setMode('menu'); }}
                  className="btn-icon !w-9 !h-9"
                >
                  <X className="w-4 h-4" strokeWidth={1.75} />
                </button>
              </div>
              {panelBody}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
