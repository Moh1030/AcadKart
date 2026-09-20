import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useListings } from '@/features/listings/hooks/useListings';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import { getStructuredAddress } from '@/utils/geo';

const EMPTY_LOCATION = { area: '', city: '', state: '', lat: null, lng: null };

export function usePostAdForm() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = !!id;
  const { addListing, updateListing, getListing, ensureListing, loading: listingsLoading } = useListings();
  const { user, loading } = useAuth();
  const { showToast } = useToast();

  const existingListing = isEditMode ? getListing(id) : undefined;

  useEffect(() => {
    if (!loading && !user) {
      navigate(isEditMode ? `/login?redirectTo=%2Fsell%2F${id}` : '/login?redirectTo=%2Fsell');
    }
  }, [user, loading, navigate, isEditMode, id]);

  // Guard: only college-verified users can post or edit listings
  useEffect(() => {
    if (!loading && user && !user.verified) {
      showToast('Please verify your college ID before posting an ad.', 'info');
      navigate('/verify');
    }
  }, [user, loading, navigate, showToast]);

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
  const [price, setPrice] = useState('');
  const [condition, setCondition] = useState('Good');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState(EMPTY_LOCATION);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [detecting, setDetecting] = useState(false);
  const [prefilled, setPrefilled] = useState(false);

  // Pre-fill the form once when editing an existing listing
  useEffect(() => {
    if (isEditMode && existingListing && !prefilled) {
      setImages(existingListing.images || []);
      setTitle(existingListing.title);
      setCategory(existingListing.category);
      setPrice(String(existingListing.price));
      setCondition(existingListing.condition);
      setDescription(existingListing.description);
      if (existingListing.location) {
        setLocation({
          area: existingListing.location.area || '',
          city: existingListing.location.city || '',
          state: existingListing.location.state || '',
          lat: existingListing.location.lat ?? null,
          lng: existingListing.location.lng ?? null,
        });
      }
      setPrefilled(true);
    }
  }, [isEditMode, existingListing, prefilled]);

  const handleDetectLocation = () => {
    if (!navigator.geolocation) {
      showToast('Geolocation is not supported by your browser', 'error');
      return;
    }
    setDetecting(true);
    showToast('Detecting your live location...', 'info');
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        try {
          const addr = await getStructuredAddress(latitude, longitude);
          setLocation({
            area: addr.area,
            city: addr.city,
            state: addr.state,
            lat: latitude,
            lng: longitude,
          });
          if (addr.area || addr.city) {
            showToast('Location detected — please check the fields below', 'success');
          } else {
            showToast('Location detected, but address could not be auto-filled. Please enter it manually.', 'info');
          }
        } catch {
          setLocation((prev) => ({ ...prev, lat: latitude, lng: longitude }));
          showToast('Got your coordinates, but address lookup failed. Please enter the area manually.', 'info');
        } finally {
          setDetecting(false);
        }
      },
      (err) => {
        showToast(`Failed to get location: ${err.message}`, 'error');
        setDetecting(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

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
    if (!location.area.trim() || !location.city.trim() || !location.state.trim()) {
      setError('Please fill in the pickup location (area, city, state)');
      showToast('Please fill in the pickup location', 'error');
      return;
    }
    if (!user) {
      setError('You must be signed in to post an ad');
      showToast('You must be signed in to post an ad', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const locationPayload = {
        label: `${location.area}, ${location.city}, ${location.state}`,
        area: location.area.trim(),
        city: location.city.trim(),
        state: location.state.trim(),
        lat: location.lat,
        lng: location.lng,
      };

      if (isEditMode && id) {
        await updateListing(id, {
          title: title.trim(),
          description: description.trim(),
          price: Number(price),
          category,
          condition,
          images,
          location: locationPayload,
        });
        showToast('Ad updated successfully!', 'success');
        navigate(`/listing/${id}`);
      } else {
        const newId = await addListing({
          sellerId: user.id,
          sellerName: user.name,
          sellerAvatar: user.avatarUrl,
          sellerVerified: user.verified,
          sellerRating: user.rating,
          title: title.trim(),
          description: description.trim(),
          price: Number(price),
          category,
          condition,
          images,
          status: 'active',
          location: locationPayload,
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
    price,
    setPrice,
    condition,
    setCondition,
    description,
    setDescription,
    location,
    setLocation,
    submitting,
    error,
    detecting,
    handleDetectLocation,
    handleSubmit,
  };
}
