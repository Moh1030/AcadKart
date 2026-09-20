import Modal from '@/components/ui/Modal';
import { Flag } from 'lucide-react';

/**
 * Renders the report form in a modal dialogue.
 * @param {object} props
 * @param {boolean} props.isOpen - Whether modal is open
 * @param {function} props.onClose - Close callback
 * @param {string[]} props.reasons - Available report reasons
 * @param {string} props.reportReason - Active report reason
 * @param {function} props.setReportReason - Active reason setter
 * @param {string} props.reportDetails - Freeform text additional details
 * @param {function} props.setReportDetails - Additional details setter
 * @param {boolean} props.submittingReport - Action pending state
 * @param {function} props.onSubmit - Action submit handler
 * @param {string} props.title - Listing title
 */
export default function ReportListingModal({
  isOpen,
  onClose,
  reasons,
  reportReason,
  setReportReason,
  reportDetails,
  setReportDetails,
  submittingReport,
  onSubmit,
  title,
}) {
  return (
    <Modal open={isOpen} onClose={onClose} title="Report this listing">
      <div className="max-h-[75vh] overflow-y-auto no-scrollbar space-y-4 text-left pr-0.5">
        <p className="text-body-sm text-gray-500">
          Let us know what's wrong with "{title}". Reports are reviewed by our team.
        </p>

        <div className="space-y-2">
          {reasons.map((reason) => (
            <label
              key={reason}
              className={`flex items-center gap-3 p-3 rounded-2xl border cursor-pointer transition-colors ${
                reportReason === reason ? 'border-indigo-600 bg-indigo-50/60' : 'border-gray-200 hover:bg-gray-50'
              }`}
            >
              <input
                type="radio"
                name="reportReason"
                value={reason}
                checked={reportReason === reason}
                onChange={() => setReportReason(reason)}
                className="accent-indigo-600"
              />
              <span className="text-body-sm text-gray-800 font-medium">{reason}</span>
            </label>
          ))}
        </div>

        <div>
          <label className="text-body-sm text-gray-500 mb-1 block">
            Additional details {reportReason === 'Other' && <span className="text-red-500">*</span>}
          </label>
          <textarea
            value={reportDetails}
            onChange={(e) => setReportDetails(e.target.value)}
            placeholder="Optional — add any extra context that could help our review team"
            rows={3}
            className="input-base resize-none"
            maxLength={500}
          />
        </div>

        <div className="flex gap-3 pt-1 sticky bottom-0 bg-white">
          <button
            onClick={onClose}
            className="btn-secondary flex-1"
            disabled={submittingReport}
          >
            Cancel
          </button>
          <button
            onClick={onSubmit}
            disabled={submittingReport || !reportReason}
            className="flex-1 rounded-btn bg-red-600 text-white font-semibold px-4 py-2.5 hover:bg-red-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
          >
            <Flag className="w-4 h-4" />
            {submittingReport ? 'Submitting...' : 'Submit Report'}
          </button>
        </div>
      </div>
    </Modal>
  );
}
