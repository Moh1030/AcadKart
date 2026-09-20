/**
 * Renders the loading skeleton placeholder for the Chat page.
 */
export default function ChatSkeleton() {
  return (
    <div className="max-w-7xl mx-auto px-6 py-8 animate-pulse">
      <div className="card bg-white border border-gray-100 h-[600px] flex">
        <div className="w-80 border-r border-gray-100 p-4 space-y-4">
          <div className="h-6 w-1/3 rounded bg-gray-200" />
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex gap-3">
                <div className="w-10 h-10 rounded-full bg-gray-200" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-1/2 rounded bg-gray-200" />
                  <div className="h-3 w-5/6 rounded bg-gray-200" />
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="flex-1 p-6 space-y-6 flex flex-col justify-between">
          <div className="flex justify-between items-center pb-4 border-b border-gray-100">
            <div className="flex gap-3 items-center">
              <div className="w-10 h-10 rounded-full bg-gray-200" />
              <div className="h-5 w-24 rounded bg-gray-200" />
            </div>
            <div className="h-5 w-8 rounded bg-gray-200" />
          </div>
          <div className="flex-1 space-y-4 pt-4">
            <div className="flex justify-start">
              <div className="h-10 w-1/3 rounded-2xl bg-gray-200" />
            </div>
            <div className="flex justify-end">
              <div className="h-10 w-1/4 rounded-2xl bg-gray-200" />
            </div>
          </div>
          <div className="h-12 w-full rounded-2xl bg-gray-200" />
        </div>
      </div>
    </div>
  );
}
