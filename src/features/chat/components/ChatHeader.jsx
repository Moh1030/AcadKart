import { Link } from 'react-router-dom';
import { ArrowLeft, BadgeCheck, MoreVertical } from 'lucide-react';
import ChatDropdownMenu from './ChatDropdownMenu';

/**
 * Top bar header for the active conversation containing user info and settings trigger.
 * @param {object} props
 * @param {function} props.onBack - Mobile back handler
 * @param {object} props.otherParty - Details of the other participant in discussion
 * @param {boolean} props.isVerified - Verification state badge flag
 * @param {function} props.onMenuToggle - Action to toggle options menu
 * @param {boolean} props.menuOpen - Options menu open state
 * @param {object} props.menuRef - Ref anchor for outside clicks
 * @param {object} props.activeConv - Conversation data
 * @param {function} props.onMarkUnread - Action to mark conversation unread
 * @param {function} props.onDeleteChat - Action to hide conversation from listing
 * @param {function} props.onReportClick - Action to display user reporting modal
 */
export default function ChatHeader({
  onBack,
  otherParty,
  isVerified,
  onMenuToggle,
  menuOpen,
  menuRef,
  activeConv,
  onMarkUnread,
  onDeleteChat,
  onReportClick,
}) {
  return (
    <div className="flex items-center gap-3 p-4 border-b border-gray-100 bg-white shadow-sm shadow-gray-100/50 w-full">
      <button
        onClick={onBack}
        className="md:hidden p-2 rounded-2xl hover:bg-gray-55"
      >
        <ArrowLeft className="w-5 h-5 text-gray-900" />
      </button>
      {otherParty && (
        <Link
          to={`/profile/${otherParty.id}`}
          className="flex items-center gap-3 flex-1 min-w-0 group text-left"
        >
          <img
            src={otherParty.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100'}
            alt={otherParty.name}
            className="w-10 h-10 rounded-full object-cover border border-gray-100 group-hover:opacity-80 transition-opacity"
          />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5">
              <h2 className="text-body-md font-bold text-gray-900 truncate group-hover:text-indigo-600 transition-colors">
                {otherParty.name}
              </h2>
              {isVerified && <BadgeCheck className="w-4 h-4 text-indigo-600 shrink-0" />}
            </div>
            <p className="text-[10px] text-green-600 font-bold tracking-wide uppercase">Active now</p>
          </div>
        </Link>
      )}
      <div className="relative" ref={menuRef}>
        <button
          onClick={onMenuToggle}
          className="p-2 rounded-2xl hover:bg-gray-50 text-gray-500"
        >
          <MoreVertical className="w-5 h-5" />
        </button>
        <ChatDropdownMenu
          isOpen={menuOpen}
          otherParty={otherParty}
          activeConv={activeConv}
          onMarkUnread={onMarkUnread}
          onDeleteChat={onDeleteChat}
          onReportClick={onReportClick}
        />
      </div>
    </div>
  );
}
