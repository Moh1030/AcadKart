import { X } from 'lucide-react';

export default function Modal({ open, onClose, title, children, maxWidth = 'max-w-lg' }) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-on-surface/40 backdrop-blur-sm" onClick={onClose} />
      <div className={`relative bg-surface-container-lowest rounded-card shadow-elev-2 w-full ${maxWidth} max-h-[90vh] overflow-y-auto`}>
        {title && (
          <div className="flex items-center justify-between p-4 border-b border-outline-variant/30 sticky top-0 bg-surface-container-lowest z-10">
            <h2 className="text-title-md text-on-surface">{title}</h2>
            <button onClick={onClose} className="p-1.5 rounded-btn hover:bg-surface-container transition-colors">
              <X className="w-5 h-5 text-on-surface-variant" />
            </button>
          </div>
        )}
        <div className="p-4">{children}</div>
      </div>
    </div>
  );
}
