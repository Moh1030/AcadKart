import { Check, X, Tag } from 'lucide-react';
import { formatTime, formatPrice } from '@/utils/format';

/**
 * Renders a chat message bubble, including ticket-style offer bubbles.
 */
export default function MessageBubble({ msg, isMe, isSeller = false, onRespondOffer }) {
  const isOffer = msg.type === 'offer';

  if (isOffer) {
    const status = msg.offerStatus;
    const canRespond = !isMe && isSeller && !status && typeof onRespondOffer === 'function';

    return (
      <div className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
        <div className="max-w-[80%] w-64 bg-cream text-plum border-[1.5px] border-plum shadow-hard-sm rounded-[12px] ticket-notch overflow-hidden text-left">
          <div className="px-3.5 py-2 bg-mint text-plum border-b-[1.5px] border-dashed border-plum flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-medium uppercase tracking-[0.12em]">
              <Tag className="w-3.5 h-3.5" strokeWidth={1.75} />
              Offer Ticket
            </span>
            {status && (
              <span
                className={`font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                  status === 'accepted'
                    ? 'bg-cream text-plum border-plum font-medium'
                    : 'bg-plum text-cream border-plum'
                }`}
              >
                {status}
              </span>
            )}
          </div>
          <div className="p-3.5 space-y-2.5">
            <p className="font-mono text-2xl font-medium text-plum leading-none">
              {formatPrice(Number(msg.amount || 0))}
            </p>
            {canRespond && (
              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => onRespondOffer(msg.id, 'accepted')}
                  className="flex-1 inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-lg bg-mint text-plum border-[1.5px] border-plum font-mono text-[11px] font-medium hover:bg-mint/80 transition-colors"
                >
                  <Check className="w-3.5 h-3.5" strokeWidth={2} />
                  Accept
                </button>
                <button
                  type="button"
                  onClick={() => onRespondOffer(msg.id, 'declined')}
                  className="flex-1 inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-lg bg-plum text-cream border-[1.5px] border-plum font-mono text-[11px] font-medium hover:bg-plum/90 transition-colors"
                >
                  <X className="w-3.5 h-3.5" strokeWidth={2} />
                  Decline
                </button>
              </div>
            )}
            <div className="flex items-center gap-1 font-mono text-[9px] uppercase tracking-wider text-plum/55">
              <span>{formatTime(msg.createdAt)}</span>
              {isMe && <span>· {msg.seen ? 'Seen' : 'Sent'}</span>}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-[70%] px-4 py-3 rounded-[12px] border-[1.5px] ${
          isMe
            ? 'bg-plum text-cream border-plum shadow-hard-sm'
            : 'bg-cream text-plum border-plum/35'
        }`}
      >
        <p className="text-body-sm leading-relaxed break-words">{msg.text}</p>
        <div
          className={`flex items-center gap-1 mt-1 font-mono text-[9px] uppercase tracking-wider ${
            isMe ? 'opacity-75' : 'text-plum/55'
          }`}
        >
          <span>{formatTime(msg.createdAt)}</span>
          {isMe && <span>· {msg.seen ? 'Seen' : 'Sent'}</span>}
        </div>
      </div>
    </div>
  );
}
