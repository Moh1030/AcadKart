import { Link } from 'react-router-dom';
import { UserRound, Package, EyeOff, Trash2, Flag } from 'lucide-react';

/**
 * Dropdown options overlay for managing conversations.
 * @param {object} props
 * @param {boolean} props.isOpen - Visibility flag
 * @param {object} props.otherParty - Recipient metadata
 * @param {object} props.activeConv - Conversation data
 * @param {function} props.onMarkUnread - Action to mark conversation unread
 * @param {function} props.onDeleteChat - Action to hide conversation from listing
 * @param {function} props.onReportClick - Action to display user reporting modal
 */
export default function ChatDropdownMenu({
  isOpen,
  otherParty,
  activeConv,
  onMarkUnread,
  onDeleteChat,
  onReportClick,
}) {
  if (!isOpen || !otherParty || !activeConv) return null;

  return (
    <div
      className="absolute right-0 top-full mt-1 w-56 bg-white rounded-2xl border border-gray-100 shadow-xl shadow-gray-200/40 py-1.5 z-20 text-left"
    >
      <Link
        to={`/profile/${otherParty.id}`}
        className="w-full flex items-center gap-2.5 px-4 py-2.5 text-body-sm font-medium text-gray-700 hover:bg-gray-55"
      >
        <UserRound className="w-4 h-4 text-gray-400" />
        View Profile
      </Link>
      <Link
        to={`/listing/${activeConv.listingId}`}
        className="w-full flex items-center gap-2.5 px-4 py-2.5 text-body-sm font-medium text-gray-700 hover:bg-gray-55"
      >
        <Package className="w-4 h-4 text-gray-400" />
        View Listing
      </Link>
      <button
        onClick={onMarkUnread}
        className="w-full flex items-center gap-2.5 px-4 py-2.5 text-body-sm font-medium text-gray-700 hover:bg-gray-55"
      >
        <EyeOff className="w-4 h-4 text-gray-400" />
        Mark as Unread
      </button>
      <button
        onClick={onDeleteChat}
        className="w-full flex items-center gap-2.5 px-4 py-2.5 text-body-sm font-medium text-gray-700 hover:bg-gray-55"
      >
        <Trash2 className="w-4 h-4 text-gray-400" />
        Delete Chat
      </button>
      <div className="my-1 border-t border-gray-100" />
      <button
        onClick={onReportClick}
        className="w-full flex items-center gap-2.5 px-4 py-2.5 text-body-sm font-medium text-red-600 hover:bg-red-50"
      >
        <Flag className="w-4 h-4" />
        Report {otherParty.name}
      </button>
    </div>
  );
}
