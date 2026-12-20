import { X } from 'lucide-react';

export default function Modal({ open, onClose, title, children, maxWidth = 'max-w-lg' }) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-plum/60 transition-opacity" onClick={onClose} />
      <div className={`relative bg-bg rounded-[14px] border-[1.5px] border-ink shadow-hard-lg w-full ${maxWidth} max-h-[90vh] overflow-y-auto z-10`}>
        {title && (
          <div className="flex items-center justify-between p-4 sm:p-5 border-b-[1.5px] border-dashed border-ink/30 sticky top-0 bg-bg z-10">
            <h2 className="font-display text-title-md font-bold text-ink">{title}</h2>
            <button onClick={onClose} aria-label="Close dialog" className="p-1.5 rounded-lg text-ink/70 hover:text-ink hover:bg-mint/40 border border-transparent hover:border-ink transition-colors">
              <X className="w-5 h-5" strokeWidth={1.75} />
            </button>
          </div>
        )}
        <div className="p-4 sm:p-6">{children}</div>
      </div>
    </div>
  );
}
