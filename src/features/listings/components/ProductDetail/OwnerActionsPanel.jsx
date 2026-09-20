import { Pencil, RotateCcw, Trash2 } from 'lucide-react';

/**
 * Renders edit, delete, and sold action buttons for the item owner.
 * @param {object} props
 * @param {object} props.listing - Listing object
 * @param {boolean} props.isSold - Whether the listing status is sold
 * @param {boolean} props.markingSold - Whether the sold action is submitting
 * @param {function} props.onEdit - Edit handler callback
 * @param {function} props.onMarkActive - Relist handler callback
 * @param {function} props.onMarkSold - Mark as sold callback
 * @param {function} props.onDeleteClick - Trigger delete modal callback
 */
export default function OwnerActionsPanel({
  listing,
  isSold,
  markingSold,
  onEdit,
  onMarkActive,
  onMarkSold,
  onDeleteClick,
}) {
  return (
    <div className="card p-5 bg-indigo-50/60 border-indigo-100 space-y-4 pt-4 text-left">
      <div>
        <p className="text-body-md font-semibold text-gray-900">This is your listing</p>
        <p className="text-body-sm text-gray-500 mt-0.5">
          {isSold ? "You've marked this item as sold." : 'Buyers will see a chat option here instead of this panel.'}
        </p>
      </div>
      <div className="flex flex-wrap gap-3">
        <button
          onClick={onEdit}
          className="btn-secondary"
        >
          <Pencil className="w-4 h-4" />
          Edit Listing
        </button>
        {isSold ? (
          <button
            onClick={onMarkActive}
            disabled={markingSold}
            className="btn-secondary"
          >
            <RotateCcw className="w-4 h-4" />
            {markingSold ? 'Updating...' : 'Relist as Available'}
          </button>
        ) : (
          <button
            onClick={onMarkSold}
            disabled={markingSold}
            className="btn-secondary"
          >
            {markingSold ? 'Updating...' : 'Mark as Sold'}
          </button>
        )}
        <button
          onClick={onDeleteClick}
          className="btn-secondary !text-red-600 !border-red-200 hover:!bg-red-55"
        >
          <Trash2 className="w-4 h-4" />
          Delete
        </button>
      </div>
    </div>
  );
}
