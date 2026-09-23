import MessageBubble from './MessageBubble';

/**
 * Scrollable list thread viewport rendering all messages.
 * @param {object} props
 * @param {object[]} props.activeMessages - Messages for the active conversation
 * @param {object} props.messagesEndRef - Scroll target anchor ref
 * @param {string} props.userId - Authenticated user ID
 */
export default function MessageThread({
  activeMessages,
  messagesEndRef,
  userId,
}) {
  return (
    <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-slate-50/40 no-scrollbar">
      {activeMessages.length === 0 ? (
        <div className="flex items-center justify-center h-full">
          <p className="text-body-sm text-slate-400">Send a message to start the conversation</p>
        </div>
      ) : (
        activeMessages.map((msg) => (
          <MessageBubble
            key={msg.id}
            msg={msg}
            isMe={msg.senderId === userId}
          />
        ))
      )}
      <div ref={messagesEndRef} />
    </div>
  );
}
