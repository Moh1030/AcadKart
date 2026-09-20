import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { storage } from '@/config/firebase';

const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || '';
const UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET || '';

/**
 * Uploads a single image file to Cloudinary, falling back to Firebase Storage if unconfigured.
 * @param {File} file
 */
export async function uploadImage(file) {
  if (CLOUD_NAME && UPLOAD_PRESET) {
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('upload_preset', UPLOAD_PRESET);

      const res = await fetch(
        `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
        { method: 'POST', body: formData }
      );

      if (res.ok) {
        const data = await res.json();
        return data.secure_url;
      }
    } catch (err) {
      console.warn('Cloudinary upload failed, falling back to Firebase Storage:', err);
    }
  }

  try {
    const fileRef = ref(storage, `listings/${Date.now()}_${file.name}`);
    const snapshot = await uploadBytes(fileRef, file);
    return await getDownloadURL(snapshot.ref);
  } catch (err) {
    console.error('Firebase Storage upload failed:', err);
    return URL.createObjectURL(file);
  }
}

/**
 * Uploads multiple image files.
 * @param {File[]} files
 */
export async function uploadImages(files) {
  return Promise.all(files.map((f) => uploadImage(f)));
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
