import { Link } from 'react-router-dom';
import { ChevronDown, AlertTriangle, BookOpen, GraduationCap } from 'lucide-react';
import ImageUpload from '@/features/listings/components/ImageUpload';
import { CATEGORIES } from '@/utils/types';
import { TEXTBOOK_BRANCHES, TEXTBOOK_SEMESTERS } from '@/features/listings/constants/campusOptions';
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
  } = usePostAdForm();

  return (
    <div className="reading-container py-6 sm:py-10">
      <PageHeader
        title={isEditMode ? 'Edit Ad' : 'Post an Ad'}
        subtitle={isEditMode ? 'Update your listing details' : 'List your item for sale on campus'}
      />

      <form onSubmit={handleSubmit} className="space-y-6 text-left">
        {missingCollegeArea ? (
          <div className="card p-5 bg-mint/30 border border-plum/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <GraduationCap className="w-5 h-5 text-plum shrink-0 mt-0.5" strokeWidth={1.75} />
              <div>
                <p className="text-body-sm font-semibold text-plum">
                  Set your college and city before posting
                </p>
                <p className="text-body-xs text-plum/80 mt-0.5">
                  Listings automatically inherit your college area so nearby students can find them.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => window.dispatchEvent(new CustomEvent('ak-open-area-prompt'))}
                className="btn-primary btn-sm"
              >
                Set college
              </button>
              <Link to="/profile?edit=college" className="btn-link text-xs">
                Profile
              </Link>
            </div>
          </div>
        ) : sellerCollege ? (
          <div className="flex items-center gap-2 text-body-xs font-mono text-plum/80">
            <GraduationCap className="w-4 h-4 text-plum shrink-0" strokeWidth={1.75} />
            <span>
              Posting under <strong>{sellerCollege}</strong>
              {sellerCollegeCity ? `, ${sellerCollegeCity}` : ''}
            </span>
          </div>
        ) : null}

        {/* Listing type segmented control: Sell | Rent out */}
        <div className="card p-5 sm:p-6">
          <span className="text-body-sm font-semibold text-plum mb-3 block">
            I want to
          </span>
          <div
            role="tablist"
            aria-label="Listing type"
            className="inline-flex items-center p-1 rounded-full border border-plum/25 bg-cream"
          >
            {[
              { key: 'sale', label: 'Sell' },
              { key: 'rent', label: 'Rent out' },
            ].map((opt) => {
              const selected = listingType === opt.key;
              return (
                <button
                  key={opt.key}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setListingType(opt.key)}
                  className={`px-6 py-2 rounded-full text-sm font-semibold transition-colors ${
                    selected ? 'bg-plum text-cream' : 'text-plum hover:bg-mint/40'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Photos */}
        <div className="card p-5 sm:p-6 border border-plum/20 rounded-2xl shadow-sm">
          <label className="text-body-sm font-semibold text-plum mb-3 block">
            Photos <span className="text-plum">*</span>
          </label>
          <ImageUpload images={images} onChange={setImages} max={6} />
        </div>

        {/* Title */}
        <div className="card p-5 sm:p-6 border border-plum/20 rounded-2xl shadow-sm">
          <label htmlFor="ad-title" className="text-body-sm font-semibold text-plum mb-2 block">
            Ad Title <span className="text-plum">*</span>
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
          <span className="text-body-xs text-plum/50 block text-right mt-1.5 font-medium">
            {title.length}/100
          </span>
        </div>

        {/* Category & Condition */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="card p-5 sm:p-6 border border-plum/20 rounded-2xl shadow-sm">
            <label htmlFor="ad-category" className="text-body-sm font-semibold text-plum mb-2 block">
              Category <span className="text-plum">*</span>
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
              <ChevronDown className="w-5 h-5 text-plum/50 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          <div className="card p-5 sm:p-6 border border-plum/20 rounded-2xl shadow-sm">
            <label htmlFor="ad-condition" className="text-body-sm font-semibold text-plum mb-2 block">
              Condition <span className="text-plum">*</span>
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
              <ChevronDown className="w-5 h-5 text-plum/50 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>
        </div>

        {/* Textbook-specific optional fields */}
        {category === 'Textbooks' && (
          <div className="card p-5 sm:p-6 bg-mint/20 space-y-4">
            <p className="font-mono text-xs uppercase tracking-wider text-plum flex items-center gap-2 font-medium">
              <BookOpen className="w-4 h-4" strokeWidth={1.75} />
              Textbook Details (Optional)
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="tb-branch" className="text-body-xs font-semibold text-plum mb-1.5 block">
                  Branch
                </label>
                <div className="relative">
                  <select
                    id="tb-branch"
                    value={branch}
                    onChange={(e) => setBranch(e.target.value)}
                    className="input-base appearance-none pr-10 cursor-pointer"
                  >
                    <option value="">Any branch</option>
                    {TEXTBOOK_BRANCHES.map((b) => (
                      <option key={b} value={b}>{b}</option>
                    ))}
                  </select>
                  <ChevronDown className="w-4 h-4 text-plum/55 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>
              <div>
                <label htmlFor="tb-sem" className="text-body-xs font-semibold text-plum mb-1.5 block">
                  Semester
                </label>
                <div className="relative">
                  <select
                    id="tb-sem"
                    value={semester}
                    onChange={(e) => setSemester(e.target.value)}
                    className="input-base appearance-none pr-10 cursor-pointer"
                  >
                    <option value="">Any semester</option>
                    {TEXTBOOK_SEMESTERS.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                  <ChevronDown className="w-4 h-4 text-plum/55 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Price (+ Rent period & deposit when Rent out) */}
        <div className="card p-5 sm:p-6 space-y-4">
          <div className={`grid grid-cols-1 ${listingType === 'rent' ? 'sm:grid-cols-3' : ''} gap-4`}>
            <div>
              <label htmlFor="ad-price" className="text-body-sm font-semibold text-plum mb-2 block">
                {listingType === 'rent' ? `Rent per ${rentPeriod} (₹)` : 'Price (₹)'}{' '}
                <span className="text-plum">*</span>
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 font-mono text-sm text-plum/60">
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
                  className="input-base pl-8 font-mono"
                />
              </div>
            </div>

            {listingType === 'rent' && (
              <>
                <div>
                  <label htmlFor="ad-period" className="text-body-sm font-semibold text-plum mb-2 block">
                    Period <span className="text-plum">*</span>
                  </label>
                  <div className="relative">
                    <select
                      id="ad-period"
                      value={rentPeriod}
                      onChange={(e) => setRentPeriod(e.target.value)}
                      className="input-base appearance-none pr-10 cursor-pointer"
                    >
                      <option value="day">Per day</option>
                      <option value="week">Per week</option>
                      <option value="month">Per month</option>
                    </select>
                    <ChevronDown className="w-4 h-4 text-plum/60 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                </div>
                <div>
                  <label htmlFor="ad-deposit" className="text-body-sm font-semibold text-plum mb-2 block">
                    Deposit (₹, optional)
                  </label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 font-mono text-sm text-plum/60">
                      ₹
                    </span>
                    <input
                      id="ad-deposit"
                      type="number"
                      value={deposit}
                      onChange={(e) => setDeposit(e.target.value)}
                      placeholder="0"
                      min="0"
                      max="100000"
                      className="input-base pl-8 font-mono"
                    />
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Description */}
        <div className="card p-5 sm:p-6 border border-plum/20 rounded-2xl shadow-sm">
          <label htmlFor="ad-description" className="text-body-sm font-semibold text-plum mb-2 block">
            Description <span className="text-plum">*</span>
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
          <span className="text-body-xs text-plum/50 block text-right mt-1.5 font-medium">
            {description.length}/1000
          </span>
        </div>

        {error && (
          <div className="banner-error" role="alert">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={2} />
            <span>Couldn&apos;t save ad — {error}</span>
          </div>
        )}

        {/* Submit Buttons */}
        <div className="flex gap-4 pt-2">
          <button
            type="submit"
            disabled={submitting || missingCollegeArea}
            className="btn-primary flex-1 py-3"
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
            onClick={() => navigate(-1)}
            disabled={submitting}
            className="btn-secondary py-3 px-6"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
