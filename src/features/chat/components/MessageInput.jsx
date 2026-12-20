import { Send, Tag } from 'lucide-react';

export default function MessageInput({ onSubmit, value, onChange, onOfferClick }) {
  return (
    <form onSubmit={onSubmit} className="flex items-center gap-2.5 p-4 border-t-[1.5px] border-plum/25 bg-cream">
      {onOfferClick && (
        <button
          type="button"
          onClick={onOfferClick}
          aria-label="Make an offer"
          title="Make an offer"
          className="btn-secondary !p-2.5 !h-11 shrink-0"
        >
          <Tag className="w-4 h-4" strokeWidth={1.75} />
          <span className="hidden sm:inline text-xs font-mono uppercase">Offer</span>
        </button>
      )}
      <input
        type="text"
        value={value}
        onChange={onChange}
        placeholder="Type a message..."
        aria-label="Message input"
        className="input-base flex-1"
      />
      <button
        type="submit"
        aria-label="Send message"
        disabled={!value.trim()}
        className="btn-primary !p-3 !w-11 !h-11 shrink-0"
      >
        <Send className="w-4 h-4" strokeWidth={1.75} />
      </button>
    </form>
  );
}
