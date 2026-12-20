import MessageBubble from './MessageBubble';

export default function MessageThread({
  activeMessages,
  messagesEndRef,
  userId,
  isSeller = false,
  onRespondOffer,
}) {
  return (
    <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-plum/5 no-scrollbar">
      {activeMessages.length === 0 ? (
        <div className="flex items-center justify-center h-full">
          <p className="font-mono text-xs uppercase tracking-wider text-plum/55">
            Send a message to start the conversation
          </p>
        </div>
      ) : (
        activeMessages.map((msg) => (
          <MessageBubble
            key={msg.id}
            msg={msg}
            isMe={msg.senderId === userId}
            isSeller={isSeller}
            onRespondOffer={onRespondOffer}
          />
        ))
      )}
      <div ref={messagesEndRef} />
    </div>
  );
}
