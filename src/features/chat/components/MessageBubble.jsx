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
        className={`max-w-[70%] px-4 py-3 rounded-3xl shadow-sm ${
          isMe
            ? 'bg-indigo-600 text-white rounded-br-sm'
            : 'bg-white text-gray-900 border border-gray-100 rounded-bl-sm'
        }`}
      >
        <p className="text-body-md leading-relaxed break-words">{msg.text}</p>
        <div
          className={`flex items-center gap-1 mt-1 text-[9px] font-bold uppercase tracking-wider ${
            isMe ? 'text-indigo-200' : 'text-gray-400'
          }`}
        >
          <span>{formatTime(msg.createdAt)}</span>
          {isMe && <span>· {msg.seen ? 'Seen' : 'Sent'}</span>}
        </div>
      </div>
    </div>
  );
}
