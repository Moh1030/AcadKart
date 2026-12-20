import ConversationListItem from './ConversationListItem';
import AnimatedList from '@/components/reactbits/AnimatedList/AnimatedList';
import EmptyIllustration from '@/components/ui/EmptyIllustration';

/**
 * Renders the sidebar navigation showing all user conversations.
 * @param {object} props
 * @param {object[]} props.conversations - List of all conversation objects
 * @param {string} props.activeConversationId - Currently active conversation ID
 * @param {function} props.setActiveConversationId - Action to change active conversation
 * @param {object} props.user - Logged in user metadata
 * @param {boolean} props.showThread - If thread view is active on mobile layout
 */
export default function ConversationList({
  conversations,
  activeConversationId,
  setActiveConversationId,
  user,
  showThread,
}) {
  return (
    <div className={`${showThread ? 'hidden md:flex' : 'flex'} w-full md:w-80 lg:w-96 flex-col border-r border-plum/20 bg-cream`}>
      <div className="p-5 border-b border-plum/20 bg-cream">
        <h1 className="font-display text-xl font-bold text-plum tracking-tight">Messages</h1>
      </div>
      <div className="flex-1 overflow-y-auto no-scrollbar">
        {conversations.length === 0 ? (
          <div className="p-8 text-center space-y-2">
            <EmptyIllustration type="chats" className="w-24 h-20 mb-2" />
            <p className="font-display font-bold text-body-sm text-plum">No conversations yet</p>
            <p className="text-body-xs text-plum/65">Start chatting from a listing page</p>
          </div>
        ) : (
          <AnimatedList
            items={conversations}
            renderItem={(conv) => (
              <ConversationListItem
                conv={conv}
                activeConversationId={activeConversationId}
                setActiveConversationId={setActiveConversationId}
                user={user}
              />
            )}
          />
        )}
      </div>
    </div>
  );
}
