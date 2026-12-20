import { Send } from 'lucide-react';

/**
 * Text message inputs and button trigger inside chat window.
 * @param {object} props
 * @param {function} props.onSubmit - Submission action handler
 * @param {string} props.value - Text message field string
 * @param {function} props.onChange - Field modification action handler
 */
export default function MessageInput({ onSubmit, value, onChange }) {
  return (
    <form onSubmit={onSubmit} className="flex items-center gap-3 p-4 border-t border-ink/20 bg-bg">
      <input
        type="text"
        value={value}
        onChange={onChange}
        placeholder="Type a message..."
        className="bg-ink/5 border border-ink/20 rounded-xl py-2.5 px-4 flex-1 outline-none text-body-sm text-ink focus:bg-bg focus:border-ink focus:ring-2 focus:ring-ink/25 transition-all"
      />
      <button
        type="submit"
        disabled={!value.trim()}
        className="btn-primary !p-3 !w-11 !h-11 rounded-xl disabled:opacity-40 shadow-xs shrink-0 flex items-center justify-center"
      >
        <Send className="w-4 h-4 text-cream" />
      </button>
    </form>
  );
}
