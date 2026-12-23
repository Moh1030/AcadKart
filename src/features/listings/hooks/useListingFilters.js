import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useListings } from '@/features/listings/hooks/useListings';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useGeolocation } from '@/hooks/useGeolocation';
import { haversineKm } from '@/utils/geo';
import { buildAreaKey } from '@/utils/colleges';

export const DEFAULT_MAX_PRICE = 100000;
export const DEFAULT_MAX_DISTANCE = 50;

export const SORT_OPTIONS = [
  { value: 'relevance', label: 'Relevance' },
  { value: 'newest', label: 'Newest' },
  { value: 'price-low', label: 'Price: low → high' },
  { value: 'price-high', label: 'Price: high → low' },
  { value: 'distance', label: 'Nearest' },
  { value: 'views', label: 'Most viewed' },
];

export const CONDITIONS = ['New', 'Like New', 'Good', 'Fair', 'Poor'];
export const RENT_PERIODS = ['day', 'week', 'month'];

function parseCsv(value) {
  if (!value) return [];
  return value.split(',').map((s) => s.trim()).filter(Boolean);
}

function normalizeScope(rawScope, legacyCampus) {
  if (rawScope === 'nearby' || rawScope === 'college' || rawScope === 'all') {
    return rawScope;
  }
  if (legacyCampus === '1') return 'college';
  return '';
}

export function buildFilterParams(state) {
  const params = new URLSearchParams();
  if (state.q?.trim()) params.set('q', state.q.trim());
  if (state.type && state.type !== 'all') params.set('type', state.type);
  if (state.categories?.length) params.set('category', state.categories.join(','));
  if (state.minPrice > 0) params.set('minPrice', String(state.minPrice));
  if (state.maxPrice < DEFAULT_MAX_PRICE) params.set('maxPrice', String(state.maxPrice));
  if (state.conditions?.length) params.set('condition', state.conditions.join(','));
  if (state.maxDistance < DEFAULT_MAX_DISTANCE) params.set('maxDistance', String(state.maxDistance));
  if (state.scope && state.scope !== 'all') {
    params.set('scope', state.scope);
  } else if (state.scope === 'all') {
    params.set('scope', 'all');
  } else if (state.campus) {
    params.set('scope', 'college');
  }
  if (state.college?.trim()) params.set('college', state.college.trim());
  if (state.rentPeriod) params.set('rentPeriod', state.rentPeriod);
  if (state.sort && state.sort !== 'relevance') params.set('sort', state.sort);
  return params;
}

export function useListingFilters() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { listings, loading } = useListings();
  const { user } = useAuth();
  const { location } = useGeolocation();

  const userAreaKey = useMemo(
    () => buildAreaKey(user?.collegeState, user?.collegeCity),
    [user?.collegeState, user?.collegeCity]
  );

  const canFilterNearby = Boolean(userAreaKey);
  const canFilterCampus = Boolean(user?.college);

  const filters = useMemo(() => {
    const explicitScope = normalizeScope(
      searchParams.get('scope'),
      searchParams.get('campus')
    );
    const effectiveScope = explicitScope || (canFilterNearby ? 'nearby' : 'all');

    return {
      q: searchParams.get('q') || '',
      type: searchParams.get('type') || 'all',
      categories: parseCsv(searchParams.get('category')),
      minPrice: Number(searchParams.get('minPrice')) || 0,
      maxPrice: searchParams.get('maxPrice') ? Number(searchParams.get('maxPrice')) : DEFAULT_MAX_PRICE,
      conditions: parseCsv(searchParams.get('condition')),
      maxDistance: searchParams.get('maxDistance') ? Number(searchParams.get('maxDistance')) : DEFAULT_MAX_DISTANCE,
      scope: effectiveScope,
      campus: effectiveScope === 'college',
      college: searchParams.get('college') || '',
      rentPeriod: searchParams.get('rentPeriod') || '',
      sort: searchParams.get('sort') || 'relevance',
    };
  }, [searchParams, canFilterNearby]);

  const updateFilters = useCallback(
    (patch) => {
      const next = { ...filters, ...patch };
      // Keep legacy `campus` boolean synced with `scope`
      if ('campus' in patch && !('scope' in patch)) {
        next.scope = patch.campus ? 'college' : canFilterNearby ? 'nearby' : 'all';
      }
      if ('scope' in patch && patch.scope !== 'nearby' && !('college' in patch)) {
        next.college = '';
      }
      setSearchParams(buildFilterParams(next), { replace: true });
    },
    [filters, canFilterNearby, setSearchParams]
  );

  const clearFilters = useCallback(() => {
    setSearchParams(new URLSearchParams(), { replace: true });
  }, [setSearchParams]);

  const toggleCategory = useCallback(
    (cat) => {
      const has = filters.categories.includes(cat);
      updateFilters({
        categories: has
          ? filters.categories.filter((c) => c !== cat)
          : [...filters.categories, cat],
      });
    },
    [filters.categories, updateFilters]
  );

  const toggleCondition = useCallback(
    (cond) => {
      const has = filters.conditions.includes(cond);
      updateFilters({
        conditions: has
          ? filters.conditions.filter((c) => c !== cond)
          : [...filters.conditions, cond],
      });
    },
    [filters.conditions, updateFilters]
  );

  const filtered = useMemo(() => {
    let result = listings.filter((l) => l.status !== 'sold');

    if (filters.type === 'buy' || filters.type === 'sale') {
      result = result.filter((l) => (l.listingType || 'sale') === 'sale');
    } else if (filters.type === 'rent') {
      result = result.filter((l) => l.listingType === 'rent');
    }

    if (filters.scope === 'college' && canFilterCampus) {
      result = result.filter((l) => l.sellerCollege === user.college);
    } else if (filters.scope === 'nearby' && canFilterNearby) {
      result = result.filter((l) => l.areaKey === userAreaKey);
      if (filters.college) {
        result = result.filter((l) => l.sellerCollege === filters.college);
      }
    } else if (filters.college) {
      result = result.filter((l) => l.sellerCollege === filters.college);
    }

    if (filters.q.trim()) {
      const q = filters.q.trim().toLowerCase();
      result = result.filter(
        (l) =>
          (l.title || '').toLowerCase().includes(q) ||
          (l.description || '').toLowerCase().includes(q) ||
          (l.category || '').toLowerCase().includes(q)
      );
    }

    if (filters.categories.length > 0) {
      result = result.filter((l) => filters.categories.includes(l.category));
    }

    if (filters.conditions.length > 0) {
      result = result.filter((l) => filters.conditions.includes(l.condition));
    }

    if (filters.rentPeriod && filters.type === 'rent') {
      result = result.filter((l) => l.rentPeriod === filters.rentPeriod);
    }

    result = result.filter(
      (l) => l.price >= filters.minPrice && l.price <= filters.maxPrice
    );

    if (filters.maxDistance < DEFAULT_MAX_DISTANCE) {
      result = result.filter((l) => {
        const dist = haversineKm(location, l.location);
        return dist <= filters.maxDistance;
      });
    }

    const sorted = [...result];
    switch (filters.sort) {
      case 'newest':
        sorted.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        break;
      case 'price-low':
        sorted.sort((a, b) => (a.price || 0) - (b.price || 0));
        break;
      case 'price-high':
        sorted.sort((a, b) => (b.price || 0) - (a.price || 0));
        break;
      case 'distance':
        sorted.sort((a, b) => haversineKm(location, a.location) - haversineKm(location, b.location));
        break;
      case 'views':
        sorted.sort((a, b) => (b.views || 0) - (a.views || 0));
        break;
      default:
        sorted.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || (b.createdAt || 0) - (a.createdAt || 0));
    }

    return sorted;
  }, [listings, filters, canFilterCampus, canFilterNearby, user?.college, userAreaKey, location]);

  const activeFilterCount =
    (filters.type !== 'all' ? 1 : 0) +
    filters.categories.length +
    filters.conditions.length +
    (filters.minPrice > 0 ? 1 : 0) +
    (filters.maxPrice < DEFAULT_MAX_PRICE ? 1 : 0) +
    (filters.maxDistance < DEFAULT_MAX_DISTANCE ? 1 : 0) +
    (filters.scope === 'college' ? 1 : 0) +
    (filters.college ? 1 : 0) +
    (filters.rentPeriod ? 1 : 0);

  return {
    filters,
    updateFilters,
    clearFilters,
    toggleCategory,
    toggleCondition,
    filtered,
    loading,
    activeFilterCount,
    canFilterCampus,
    canFilterNearby,
    userAreaKey,
  };
}
