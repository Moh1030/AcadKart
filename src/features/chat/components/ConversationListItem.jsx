import { formatTimeAgo } from '@/utils/format';

/**
 * Renders a single conversation item preview button inside the list sidebar.
 * @param {object} props
 * @param {object} props.conv - The conversation data
 * @param {string} props.activeConversationId - The currently selected active conversation ID
 * @param {function} props.setActiveConversationId - Action to select a conversation
 * @param {object} props.user - Authenticated user details
 */
export default function ConversationListItem({
  conv,
  activeConversationId,
  setActiveConversationId,
  user,
}) {
  const other = user
    ? conv.buyerId === user.id
      ? { name: conv.sellerName, avatar: conv.sellerAvatar }
      : { name: conv.buyerName, avatar: conv.buyerAvatar }
    : { name: conv.sellerName, avatar: conv.sellerAvatar };

  return (
    <button
      onClick={() => setActiveConversationId(conv.id)}
      className={`w-full flex items-start gap-3 p-4 border-b border-gray-55 transition-colors ${
        activeConversationId === conv.id ? 'bg-indigo-50/30 border-l-4 border-l-indigo-65' : 'hover:bg-gray-50/60'
      }`}
    >
      <img
        src={other.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100'}
        alt={other.name}
        className="w-12 h-12 rounded-full object-cover shrink-0 border border-gray-100 shadow-sm"
      />
      <div className="flex-1 min-w-0 text-left">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1 min-w-0">
            <span className="text-body-sm font-bold text-gray-900 truncate">{other.name}</span>
          </div>
          <span className="text-[10px] text-gray-400 font-medium shrink-0">
            {formatTimeAgo(conv.lastMessageAt)}
          </span>
        </div>
        <p className="text-body-xs text-gray-500 truncate mt-0.5 font-medium">
          {conv.lastMessage || 'Start a conversation'}
        </p>
        <p className="text-[10px] text-gray-400 truncate mt-0.5">{conv.listingTitle}</p>
      </div>
      {conv.unread > 0 && (
        <span className="min-w-[18px] h-[18px] rounded-full bg-indigo-600 text-white text-[10px] font-bold flex items-center justify-center px-1 shrink-0 shadow-sm shadow-indigo-100">
          {conv.unread}
        </span>
      )}
    </button>
  );
}
