import { ChevronDown, MapPin, LocateFixed } from 'lucide-react';
import ImageUpload from '@/features/listings/components/ImageUpload';
import { CATEGORIES } from '@/utils/types';
import { PageHeader } from '@/components/layout/Breadcrumbs';
import { usePostAdForm } from '@/features/listings/hooks/usePostAdForm';

const CONDITIONS = ['New', 'Like New', 'Good', 'Fair', 'Poor'];

export default function PostAd() {
  const {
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
  } = usePostAdForm();

  return (
    <div className="max-w-3xl mx-auto px-4 md:px-12 py-6">
      <PageHeader
        title={isEditMode ? 'Edit Ad' : 'Post an Ad'}
        subtitle={isEditMode ? 'Update your listing details' : 'List your item for sale on campus'}
      />

      <form onSubmit={handleSubmit} className="space-y-6 text-left">
        {/* Photos */}
        <div className="card p-4">
          <label className="text-body-lg font-semibold text-on-surface mb-3 block">
            Photos <span className="text-secondary">*</span>
          </label>
          <ImageUpload images={images} onChange={setImages} max={6} />
        </div>

        {/* Title */}
        <div className="card p-4">
          <label htmlFor="ad-title" className="text-body-lg font-semibold text-on-surface mb-2 block">
            Ad Title <span className="text-secondary">*</span>
          </label>
          <input
            id="ad-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Engineering Mathematics Vol 1 (8th Ed)"
            maxLength={100}
            className="input-base"
          />
          <span className="text-body-xs text-outline block text-right mt-1">
            {title.length}/100
          </span>
        </div>

        {/* Category & Condition */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="card p-4">
            <label htmlFor="ad-category" className="text-body-lg font-semibold text-on-surface mb-2 block">
              Category <span className="text-secondary">*</span>
            </label>
            <div className="relative">
              <select
                id="ad-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="input-base appearance-none pr-10 cursor-pointer"
              >
                <option value="">Select Category</option>
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-5 h-5 text-outline absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          <div className="card p-4">
            <label htmlFor="ad-condition" className="text-body-lg font-semibold text-on-surface mb-2 block">
              Condition <span className="text-secondary">*</span>
            </label>
            <div className="relative">
              <select
                id="ad-condition"
                value={condition}
                onChange={(e) => setCondition(e.target.value)}
                className="input-base appearance-none pr-10 cursor-pointer"
              >
                {CONDITIONS.map((cond) => (
                  <option key={cond} value={cond}>
                    {cond}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-5 h-5 text-outline absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>
        </div>

        {/* Price */}
        <div className="card p-4">
          <label htmlFor="ad-price" className="text-body-lg font-semibold text-on-surface mb-2 block">
            Price (₹) <span className="text-secondary">*</span>
          </label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-body-lg font-bold text-outline">
              ₹
            </span>
            <input
              id="ad-price"
              type="number"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="0"
              min="0"
              max="1000000"
              className="input-base pl-8"
            />
          </div>
        </div>

        {/* Description */}
        <div className="card p-4">
          <label htmlFor="ad-description" className="text-body-lg font-semibold text-on-surface mb-2 block">
            Description <span className="text-secondary">*</span>
          </label>
          <textarea
            id="ad-description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe the item condition, edition, reason for selling, pickup preferences..."
            rows={5}
            maxLength={1000}
            className="input-base resize-none"
          />
          <span className="text-body-xs text-outline block text-right mt-1">
            {description.length}/1000
          </span>
        </div>

        {/* Pickup Location */}
        <div className="card p-4 space-y-4">
          <div className="flex items-center justify-between">
            <label className="text-body-lg font-semibold text-on-surface flex items-center gap-2">
              <MapPin className="w-5 h-5 text-indigo-600" />
              Pickup Location <span className="text-secondary">*</span>
            </label>
            <button
              type="button"
              onClick={handleDetectLocation}
              disabled={detecting}
              className="text-body-xs text-indigo-600 font-semibold hover:underline flex items-center gap-1 disabled:opacity-50"
            >
              <LocateFixed className="w-3.5 h-3.5" />
              {detecting ? 'Detecting...' : 'Use my current location'}
            </button>
          </div>

          <p className="text-body-xs text-outline">
            Specify the campus or neighborhood area so nearby buyers can estimate distance.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label htmlFor="loc-area" className="text-label-bold text-on-surface-variant mb-1 block">
                Area / Campus Hostel <span className="text-secondary">*</span>
              </label>
              <input
                id="loc-area"
                type="text"
                value={location.area}
                onChange={(e) => setLocation((prev) => ({ ...prev, area: e.target.value }))}
                placeholder="e.g. North Campus, Block C"
                className="input-base !text-body-sm"
              />
            </div>
            <div>
              <label htmlFor="loc-city" className="text-label-bold text-on-surface-variant mb-1 block">
                City <span className="text-secondary">*</span>
              </label>
              <input
                id="loc-city"
                type="text"
                value={location.city}
                onChange={(e) => setLocation((prev) => ({ ...prev, city: e.target.value }))}
                placeholder="e.g. New Delhi"
                className="input-base !text-body-sm"
              />
            </div>
            <div>
              <label htmlFor="loc-state" className="text-label-bold text-on-surface-variant mb-1 block">
                State <span className="text-secondary">*</span>
              </label>
              <input
                id="loc-state"
                type="text"
                value={location.state}
                onChange={(e) => setLocation((prev) => ({ ...prev, state: e.target.value }))}
                placeholder="e.g. Delhi"
                className="input-base !text-body-sm"
              />
            </div>
          </div>
        </div>

        {error && (
          <div className="p-3 rounded-2xl bg-error-container text-error text-body-sm font-semibold">
            {error}
          </div>
        )}

        {/* Submit Buttons */}
        <div className="flex gap-4 pt-2">
          <button
            type="submit"
            disabled={submitting}
            className="btn-primary flex-1"
          >
            {submitting
              ? isEditMode
                ? 'Updating Ad...'
                : 'Posting Ad...'
              : isEditMode
              ? 'Update Ad'
              : 'Post Ad Now'}
          </button>
          <button
            type="button"
            onClick={() => window.history.back()}
            disabled={submitting}
            className="btn-secondary"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
