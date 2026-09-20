import { Send } from 'lucide-react';

/**
 * Presentational empty state displayed when no chat conversation is open.
 */
export default function EmptyState() {
  return (
    <div className="flex-1 flex items-center justify-center text-center p-8">
      <div>
        <div className="w-16 h-16 rounded-3xl bg-indigo-50 flex items-center justify-center mx-auto mb-4">
          <Send className="w-6 h-6 text-indigo-600" />
        </div>
        <p className="text-body-md font-bold text-gray-900">Select a conversation to start messaging</p>
        <p className="text-body-xs text-gray-400 mt-1">Pick a student from the sidebar</p>
      </div>
    </div>
  );
}
