import Modal from '@/components/ui/Modal';
import { Trash2 } from 'lucide-react';

/**
 * Modal dialog for confirming delete actions.
 * @param {object} props
 * @param {boolean} props.isOpen - Whether modal is open
 * @param {function} props.onClose - Close callback
 * @param {function} props.onConfirm - Delete callback
 * @param {boolean} props.deleting - Submitting delete state
 * @param {string} props.title - Title of item being deleted
 */
export default function DeleteConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  deleting,
  title,
}) {
  return (
    <Modal open={isOpen} onClose={onClose} title="Delete this listing?">
      <p className="text-body-md text-gray-65 text-left">
        This will permanently remove "{title}" from Acadkart. This action cannot be undone.
      </p>
      <div className="flex gap-3 mt-6">
        <button
          onClick={onClose}
          className="btn-secondary flex-1"
          disabled={deleting}
        >
          Cancel
        </button>
        <button
          onClick={onConfirm}
          disabled={deleting}
          className="flex-1 rounded-btn bg-red-600 text-white font-semibold px-4 py-2.5 hover:bg-red-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
        >
          <Trash2 className="w-4 h-4" />
          {deleting ? 'Deleting...' : 'Delete Listing'}
        </button>
      </div>
    </Modal>
  );
}
