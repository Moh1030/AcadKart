import ConversationListItem from './ConversationListItem';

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
    <div className={`${showThread ? 'hidden md:flex' : 'flex'} w-full md:w-80 lg:w-96 flex-col border-r border-gray-100`}>
      <div className="p-5 border-b border-gray-100 bg-white">
        <h1 className="text-xl font-extrabold text-gray-900 tracking-tight">Messages</h1>
      </div>
      <div className="flex-1 overflow-y-auto no-scrollbar">
        {conversations.length === 0 ? (
          <div className="p-8 text-center space-y-2">
            <p className="text-body-sm font-semibold text-gray-500">No conversations yet</p>
            <p className="text-body-xs text-gray-400">Start chatting from a listing page</p>
          </div>
        ) : (
          conversations.map((conv) => (
            <ConversationListItem
              key={conv.id}
              conv={conv}
              activeConversationId={activeConversationId}
              setActiveConversationId={setActiveConversationId}
              user={user}
            />
          ))
        )}
      </div>
    </div>
  );
}
