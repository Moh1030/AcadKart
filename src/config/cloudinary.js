const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || '';
const UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET || '';
const VERIFICATION_PRESET = import.meta.env.VITE_CLOUDINARY_VERIFICATION_PRESET || '';

/**
 * Uploads a single image file to Cloudinary.
 * Throws if Cloudinary is not configured or the upload fails.
 * @param {File} file
 */
export async function uploadImage(file) {
  if (!CLOUD_NAME || !UPLOAD_PRESET) {
    throw new Error('Cloudinary is not configured — set VITE_CLOUDINARY_CLOUD_NAME and VITE_CLOUDINARY_UPLOAD_PRESET in .env');
  }

  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', UPLOAD_PRESET);

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
    { method: 'POST', body: formData }
  );

  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new Error(`Image upload failed (${res.status}): ${body}`);
  }

  const data = await res.json();
  return data.secure_url;
}

/**
 * Uploads multiple image files.
 * @param {File[]} files
 */
export async function uploadImages(files) {
  return Promise.all(files.map((f) => uploadImage(f)));
}

/**
 * Uploads a verification image to a separate Cloudinary preset/folder.
 * @param {File} file
 */
export async function uploadVerificationImage(file) {
  const preset = VERIFICATION_PRESET || UPLOAD_PRESET;
  if (!CLOUD_NAME || !preset) {
    throw new Error('Cloudinary is not configured for verification uploads');
  }

  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', preset);

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
    { method: 'POST', body: formData }
  );

  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new Error(`Verification image upload failed (${res.status}): ${body}`);
  }

  const data = await res.json();
  return data.secure_url;
}

/**
 * Injects responsive Cloudinary transformations (f_auto, q_auto, w_...) into image URLs.
 * @param {string} url
 * @param {object} options
 */
export function getOptimizedImageUrl(url, { width = 600, quality = 'auto', format = 'auto' } = {}) {
  if (!url || typeof url !== 'string') return url || '';
  if (url.includes('res.cloudinary.com') && url.includes('/upload/')) {
    return url.replace('/upload/', `/upload/f_${format},q_${quality},w_${width},c_limit/`);
  }
  // Unsplash images support direct w and q parameters
  if (url.includes('images.unsplash.com')) {
    const separator = url.includes('?') ? '&' : '?';
    return `${url}${separator}w=${width}&auto=format&fit=crop&q=80`;
  }
  return url;
}

export const cloudinaryConfigured = Boolean(CLOUD_NAME && UPLOAD_PRESET);
