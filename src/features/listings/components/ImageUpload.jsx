import { useRef, useState } from 'react';
import { UploadCloud, X, ImageIcon } from 'lucide-react';
import { uploadImages, cloudinaryConfigured } from '@/config/cloudinary';
import { useToast } from '@/hooks/useToast';


export default function ImageUpload({ images, onChange, max = 6 }) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const { showToast } = useToast();

  const handleFiles = async (files) => {
    if (!files || files.length === 0) return;
    const remaining = max - images.length;
    const toUpload = Array.from(files).slice(0, remaining);
    if (toUpload.length === 0) return;

    setUploading(true);
    try {
      const urls = await uploadImages(toUpload);
      onChange([...images, ...urls]);
    } catch (err) {
      console.error('Upload failed:', err);
      showToast(err.message || 'Upload failed', 'error');
    } finally {
      setUploading(false);
    }
  };

  const removeImage = (index) => {
    onChange(images.filter((_, i) => i !== index));
  };

  return (
    <div>
      <div
        className="border-2 border-dashed border-outline-variant rounded-card p-8 text-center cursor-pointer hover:border-primary hover:bg-surface-container-low/50 transition-all"
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          handleFiles(e.dataTransfer.files);
        }}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />
        <UploadCloud className="w-10 h-10 text-outline mx-auto mb-2" />
        <p className="text-body-lg text-on-surface font-medium mb-1">
          {uploading ? 'Uploading...' : 'Drag & drop or click to upload'}
        </p>
        <p className="text-body-sm text-on-surface-variant">
          {images.length}/{max} photos {cloudinaryConfigured ? '(Cloudinary)' : '(local preview — add Cloudinary keys)'}
        </p>
      </div>

      {images.length > 0 && (
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 mt-3">
          {images.map((url, i) => (
            <div key={i} className="relative aspect-square rounded-card overflow-hidden bg-surface-container group">
              <img src={url} alt={`Upload ${i + 1}`} className="w-full h-full object-cover" />
              <button
                onClick={() => removeImage(i)}
                className="absolute top-1 right-1 w-6 h-6 rounded-full bg-on-surface/70 text-surface flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X className="w-3.5 h-3.5" />
              </button>
              {i === 0 && (
                <span className="absolute bottom-1 left-1 badge bg-primary/90 text-on-primary">Cover</span>
              )}
            </div>
          ))}
          {images.length < max && (
            <button
              onClick={() => inputRef.current?.click()}
              className="aspect-square rounded-card border-2 border-dashed border-outline-variant flex items-center justify-center hover:border-primary hover:bg-surface-container-low/50 transition-all"
            >
              <ImageIcon className="w-6 h-6 text-outline" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
