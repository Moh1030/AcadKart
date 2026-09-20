import Modal from '@/components/ui/Modal';
import { X as CloseIcon, Flag } from 'lucide-react';

/**
 * Report modal panel for submitting feedback against other users.
 * @param {object} props
 * @param {boolean} props.isOpen - Visibility flag
 * @param {function} props.onClose - Modal exit action handler
 * @param {object} props.otherParty - The user being reported metadata
 * @param {string} props.reportReason - Feedback text field string
 * @param {function} props.setReportReason - Feedback field modification handler
 * @param {boolean} props.reportSubmitting - Submission pending status flag
 * @param {function} props.onSubmit - Action dispatch trigger
 */
export default function ReportUserModal({
  isOpen,
  onClose,
  otherParty,
  reportReason,
  setReportReason,
  reportSubmitting,
  onSubmit,
}) {
  return (
    <Modal
      open={isOpen}
      onClose={onClose}
      title={otherParty ? `Report ${otherParty.name}` : 'Report user'}
    >
      <p className="text-body-sm text-gray-505 mb-3 text-left">
        Tell us what happened. Our team will review this conversation and take action if needed.
      </p>
      <textarea
        value={reportReason}
        onChange={(e) => setReportReason(e.target.value)}
        rows={4}
        placeholder="Describe the issue..."
        className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 text-body-sm text-gray-900 outline-none focus:bg-white focus:border-indigo-65 transition-all resize-none"
      />
      <div className="flex gap-3 mt-5">
        <button
          onClick={onClose}
          className="btn-secondary flex-1"
          disabled={reportSubmitting}
        >
          <CloseIcon className="w-4 h-4" />
          Cancel
        </button>
        <button
          onClick={onSubmit}
          disabled={reportSubmitting || !reportReason.trim()}
          className="flex-1 rounded-btn bg-red-600 text-white font-semibold px-4 py-2.5 hover:bg-red-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
        >
          <Flag className="w-4 h-4" />
          {reportSubmitting ? 'Submitting...' : 'Submit Report'}
        </button>
      </div>
    </Modal>
  );
}
