import { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useListings } from '@/features/listings/hooks/useListings';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import { buildAreaKey } from '@/utils/colleges';
import { loadAkLocation } from '@/utils/landmark';

function roundCoord(value) {
  return typeof value === 'number' && Number.isFinite(value)
    ? Math.round(value * 1000) / 1000
    : null;
}

export function usePostAdForm() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = !!id;
  const { addListing, updateListing, getListing, ensureListing, loading: listingsLoading } = useListings();
  const { user, loading, refreshUser } = useAuth();
  const { showToast } = useToast();
  const verifiedRecheckedRef = useRef(false);

  const existingListing = isEditMode ? getListing(id) : undefined;

  useEffect(() => {
    if (!loading && !user) {
      navigate(isEditMode ? `/login?redirectTo=%2Fsell%2F${id}` : '/login?redirectTo=%2Fsell');
    }
  }, [user, loading, navigate, isEditMode, id]);

  // Guard: only college-verified users can post or edit listings.
  // Re-check Firestore once before redirecting so stale client state never bounces a verified user.
  useEffect(() => {
    if (loading || !user) return;
    if (user.verified === true) {
      verifiedRecheckedRef.current = false;
      return;
    }
    if (verifiedRecheckedRef.current) return;
    verifiedRecheckedRef.current = true;

    let cancelled = false;
    refreshUser()
      .then((fresh) => {
        if (cancelled) return;
        if (fresh?.verified === true) {
          verifiedRecheckedRef.current = false;
          return;
        }
        showToast('Please verify your college ID before posting an ad.', 'info');
        navigate('/verify');
      })
      .catch(() => {
        if (cancelled) return;
        showToast('Please verify your college ID before posting an ad.', 'info');
        navigate('/verify');
      });

    return () => {
      cancelled = true;
    };
  }, [user, loading, navigate, showToast, refreshUser]);

  // Guard: if editing, make sure this listing exists and belongs to the current user
  useEffect(() => {
    if (isEditMode && !listingsLoading && user) {
      if (!existingListing) {
        // Try to fetch individually (might be outside the 60 newest)
        ensureListing(id);
      } else if (existingListing.sellerId !== user.id) {
        showToast('You can only edit your own listings.', 'error');
        navigate(`/listing/${id}`);
      }
    }
  }, [isEditMode, listingsLoading, existingListing, user, id, navigate, showToast, ensureListing]);

  const [images, setImages] = useState([]);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [listingType, setListingType] = useState('sale');
  const [rentPeriod, setRentPeriod] = useState('week');
  const [deposit, setDeposit] = useState('');
  const [price, setPrice] = useState('');
  const [condition, setCondition] = useState('Good');
  const [description, setDescription] = useState('');
  const [branch, setBranch] = useState('');
  const [semester, setSemester] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [prefilled, setPrefilled] = useState(false);

  const sellerCollege = String(user?.college || '').trim();
  const sellerCollegeState = String(user?.collegeState || '').trim();
  const sellerCollegeCity = String(user?.collegeCity || '').trim();
  const areaKey = buildAreaKey(sellerCollegeState, sellerCollegeCity);
  const missingCollegeArea = Boolean(user && !loading && (!sellerCollege || !areaKey));

  // Pre-fill the form once when editing an existing listing (tolerates legacy area/city/state/meetupSpot)
  useEffect(() => {
    if (isEditMode && existingListing && !prefilled) {
      setImages(existingListing.images || []);
      setTitle(existingListing.title || '');
      setCategory(existingListing.category || '');
      setListingType(existingListing.listingType === 'rent' ? 'rent' : 'sale');
      if (existingListing.rentPeriod) setRentPeriod(existingListing.rentPeriod);
      if (typeof existingListing.deposit === 'number') setDeposit(String(existingListing.deposit));
      setPrice(existingListing.price !== undefined ? String(existingListing.price) : '');
      setCondition(existingListing.condition || 'Good');
      setDescription(existingListing.description || '');
      if (existingListing.branch) setBranch(existingListing.branch);
      if (existingListing.semester) setSemester(existingListing.semester);
      setPrefilled(true);
    }
  }, [isEditMode, existingListing, prefilled]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!user) {
      setError('You must be signed in to post an ad');
      showToast('You must be signed in to post an ad', 'error');
      return;
    }
    if (!sellerCollege || !areaKey) {
      setError('Please set your college, city, and state before posting an ad');
      showToast('Set your college and area before posting', 'info');
      return;
    }
    if (images.length === 0) {
      setError('Please add at least one photo');
      showToast('Please add at least one photo', 'error');
      return;
    }
    if (!title.trim() || !category || !price || !description.trim()) {
      setError('Please fill in all required fields');
      showToast('Please fill in all required fields', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const savedLoc = loadAkLocation();
      const lat = roundCoord(savedLoc?.lat);
      const lng = roundCoord(savedLoc?.lng);
      const coordFields = lat !== null && lng !== null ? { lat, lng } : {};

      const sellerAreaFields = {
        sellerCollege,
        sellerCollegeState,
        sellerCollegeCity,
        areaKey,
      };

      const rentFields =
        listingType === 'rent'
          ? {
              listingType: 'rent',
              rentPeriod,
              ...(deposit !== '' && Number(deposit) >= 0 ? { deposit: Number(deposit) } : {}),
            }
          : { listingType: 'sale' };

      const extraFields = {
        ...rentFields,
        ...sellerAreaFields,
        ...coordFields,
        ...(category === 'Textbooks' && branch ? { branch } : {}),
        ...(category === 'Textbooks' && semester ? { semester } : {}),
      };

      if (isEditMode && id) {
        await updateListing(id, {
          title: title.trim(),
          description: description.trim(),
          price: Number(price),
          category,
          condition,
          images,
          ...extraFields,
        });
        showToast('Ad updated successfully!', 'success');
        navigate(`/listing/${id}`);
      } else {
        const newId = await addListing({
          sellerId: user.id,
          sellerName: user.name,
          sellerAvatar: user.avatarUrl || '',
          sellerVerified: user.verified === true,
          sellerRating: user.rating,
          sellerRatingCount: user.ratingCount ?? 0,
          title: title.trim(),
          description: description.trim(),
          price: Number(price),
          category,
          condition,
          images,
          status: 'active',
          ...extraFields,
        });
        showToast('Ad posted successfully!', 'success');
        navigate(`/listing/${newId}`);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to save ad. Please try again.';
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return {
    isEditMode,
    images,
    setImages,
    title,
    setTitle,
    category,
    setCategory,
    listingType,
    setListingType,
    rentPeriod,
    setRentPeriod,
    deposit,
    setDeposit,
    price,
    setPrice,
    condition,
    setCondition,
    description,
    setDescription,
    branch,
    setBranch,
    semester,
    setSemester,
    sellerCollege,
    sellerCollegeCity,
    missingCollegeArea,
    submitting,
    error,
    handleSubmit,
    navigate,
  };
}
