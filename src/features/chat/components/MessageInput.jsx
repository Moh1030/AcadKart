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
    <form onSubmit={onSubmit} className="flex items-center gap-3 p-4 border-t border-gray-100 bg-white">
      <input
        type="text"
        value={value}
        onChange={onChange}
        placeholder="Type a message..."
        className="bg-gray-50 border border-gray-100 rounded-full py-2.5 px-5 flex-1 outline-none text-body-sm text-gray-950 focus:bg-white focus:border-indigo-65 transition-all"
      />
      <button
        type="submit"
        disabled={!value.trim()}
        className="btn-primary !p-3 !w-11 !h-11 rounded-full disabled:opacity-40 shadow-sm shrink-0"
      >
        <Send className="w-4 h-4 text-white" />
      </button>
    </form>
  );
}
