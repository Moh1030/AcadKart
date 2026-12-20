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
      className={`w-full flex items-start gap-3 p-4 border-b border-plum/20 transition-colors ${
        activeConversationId === conv.id ? 'bg-mint/35 border-l-4 border-l-plum' : 'hover:bg-plum/10'
      }`}
    >
      <img
        src={other.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100'}
        alt={other.name}
        className="w-11 h-11 rounded-full object-cover shrink-0 border border-plum/20 shadow-xs"
      />
      <div className="flex-1 min-w-0 text-left">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1 min-w-0">
            <span className="text-body-sm font-bold text-plum truncate">{other.name}</span>
          </div>
          <span className="text-[10px] text-plum/50 font-medium shrink-0">
            {formatTimeAgo(conv.lastMessageAt)}
          </span>
        </div>
        <p className="text-body-xs text-plum/70 truncate mt-0.5 font-medium">
          {conv.lastMessage || 'Start a conversation'}
        </p>
        <p className="text-[10px] text-plum/50 truncate mt-0.5">{conv.listingTitle}</p>
      </div>
      {conv.unread > 0 && (
        <span className="min-w-[18px] h-[18px] rounded-full bg-plum text-cream text-[10px] font-bold flex items-center justify-center px-1 shrink-0 shadow-xs">
          {conv.unread}
        </span>
      )}
    </button>
  );
}
