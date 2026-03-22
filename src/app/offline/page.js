'use client';

export default function OfflinePage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 p-4">
      {/* Main Container */}
      <div className="max-w-md w-full text-center">
        {/* Icon */}
        <div className="mb-6 flex justify-center">
          <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center shadow-lg">
            <svg
              className="w-8 h-8 text-white"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M8.111 16.404a5.5 5.5 0 017.778 0M12 20h.01m-7.08-7.071c3.904-3.905 10.236-3.905 14.141 0M1.394 9.393c5.857-5.857 15.355-5.857 21.213 0"
              />
            </svg>
          </div>
        </div>

        {/* Title */}
        <h1 className="text-3xl font-bold text-slate-900 mb-3">
          You're Offline
        </h1>

        {/* Description */}
        <p className="text-slate-600 mb-2 leading-relaxed">
          It looks like you've lost your internet connection. Don't worry! You can still:
        </p>

        {/* Features Available Offline */}
        <ul className="text-left bg-white rounded-lg p-4 mb-6 shadow-sm space-y-2">
          <li className="flex items-start gap-3">
            <span className="text-green-500 font-bold mt-0.5">✓</span>
            <span className="text-slate-700 text-sm">
              <strong>Browse saved items</strong> - View items you've already loaded
            </span>
          </li>
          <li className="flex items-start gap-3">
            <span className="text-green-500 font-bold mt-0.5">✓</span>
            <span className="text-slate-700 text-sm">
              <strong>Access your cart</strong> - Review what you've saved
            </span>
          </li>
          <li className="flex items-start gap-3">
            <span className="text-green-500 font-bold mt-0.5">✓</span>
            <span className="text-slate-700 text-sm">
              <strong>Read cached pages</strong> - Access recently visited pages
            </span>
          </li>
          <li className="flex items-start gap-3">
            <span className="text-amber-500 font-bold mt-0.5">!</span>
            <span className="text-slate-700 text-sm">
              <strong>Limited functionality</strong> - Search and checkout require connection
            </span>
          </li>
        </ul>

        {/* What to do next */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
          <p className="text-blue-900 text-sm">
            <span className="font-semibold">What to do:</span>
            <br />
            Check your internet connection and try refreshing the page.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3 flex-col sm:flex-row">
          <button
            onClick={() => window.location.reload()}
            className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold py-3 px-4 rounded-lg hover:shadow-lg active:scale-95 transition-all duration-200"
          >
            Retry Connection
          </button>
          <button
            onClick={() => window.history.back()}
            className="flex-1 bg-slate-200 text-slate-900 font-semibold py-3 px-4 rounded-lg hover:bg-slate-300 active:scale-95 transition-all duration-200"
          >
            Go Back
          </button>
        </div>

        {/* Fun Fact */}
        <div className="mt-8 pt-6 border-t border-slate-200">
          <p className="text-slate-500 text-xs">
            💡 <strong>Fun Fact:</strong> Many apps let you browse offline. ChronoVault does too!
          </p>
        </div>
      </div>
    </div>
  );
}