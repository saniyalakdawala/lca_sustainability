/* Props: message (string), onRetry (fn?) */
export default function ErrorBox({ message, onRetry }) {
  return (
    <div className="rounded-[12px] bg-red-50 border border-red-200 p-4 flex items-start gap-3">
      <span className="text-red-500 text-lg leading-none mt-0.5 flex-shrink-0">⚠</span>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-red-700">Analysis Error</p>
        <p className="text-sm text-red-600 mt-0.5 break-words leading-relaxed">{message}</p>
      </div>
      {onRetry && (
        <button
          onClick={onRetry}
          className="text-xs text-red-700 underline hover:no-underline flex-shrink-0 mt-0.5"
        >
          Retry
        </button>
      )}
    </div>
  )
}
