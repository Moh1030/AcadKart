import { formatTime } from '@/utils/format';

/**
 * Renders a single message bubble inside the scrollable message viewport list.
 * @param {object} props
 * @param {object} props.msg - Message metadata
 * @param {boolean} props.isMe - Sent status check
 */
export default function MessageBubble({ msg, isMe }) {
  return (
    <div className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-[70%] px-4 py-3 rounded-2xl shadow-xs ${
          isMe
            ? 'bg-fill text-bg rounded-br-xs'
            : 'bg-bg text-ink border border-ink/20 rounded-bl-xs'
        }`}
      >
        <p className="text-body-md leading-relaxed break-words">{msg.text}</p>
        <div
          className={`flex items-center gap-1 mt-1 text-[9px] font-bold uppercase tracking-wider ${
            isMe ? 'text-cream' : 'text-ink/50'
          }`}
        >
          <span>{formatTime(msg.createdAt)}</span>
          {isMe && <span>· {msg.seen ? 'Seen' : 'Sent'}</span>}
        </div>
      </div>
    </div>
  );
}
