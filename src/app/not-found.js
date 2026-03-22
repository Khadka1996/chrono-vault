'use client';

import Link from 'next/link';

export default function NotFoundPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-amber-50 via-amber-100 to-amber-50 p-4">
      {/* Main Container */}
      <div className="max-w-md w-full text-center">
        {/* Icon */}
        <div className="mb-6 flex justify-center">
          <div className="w-20 h-20 bg-gradient-to-br from-amber-500 to-amber-600 rounded-full flex items-center justify-center shadow-lg">
            <span className="text-5xl font-bold text-white">404</span>
          </div>
        </div>

        {/* Title */}
        <h1 className="text-4xl font-serif font-bold text-amber-950 mb-3">
          Page Not Found
        </h1>

        {/* Description */}
        <p className="text-amber-800 mb-6 leading-relaxed text-lg">
          Sorry! The page you're looking for doesn't exist or has been moved.
        </p>

        {/* Suggestions */}
        <div className="bg-white rounded-lg p-6 mb-6 shadow-sm border border-amber-200">
          <p className="text-amber-900 font-semibold mb-3">Here's what you can do:</p>
          <ul className="text-left space-y-2">
            <li className="flex items-start gap-3">
              <span className="text-amber-600 font-bold mt-0.5">→</span>
              <span className="text-amber-800 text-sm">
                Go back to the <strong>homepage</strong> and explore
              </span>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-amber-600 font-bold mt-0.5">→</span>
              <span className="text-amber-800 text-sm">
                Browse our <strong>product collections</strong>
              </span>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-amber-600 font-bold mt-0.5">→</span>
              <span className="text-amber-800 text-sm">
                Check out <strong>auctions</strong> and rare items
              </span>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-amber-600 font-bold mt-0.5">→</span>
              <span className="text-amber-800 text-sm">
                Contact <strong>support</strong> if you need help
              </span>
            </li>
          </ul>
        </div>

        {/* Error Details (for debugging) */}
        <div className="bg-amber-50 border border-amber-300 rounded-lg p-3 mb-6">
          <p className="text-amber-900 text-xs">
            <span className="font-semibold">Error Code:</span> 404 Not Found
            <br />
            <span className="text-amber-700">The requested resource could not be found on this server.</span>
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3 flex-col sm:flex-row">
          <Link
            href="/"
            className="flex-1 bg-gradient-to-r from-amber-600 to-amber-700 text-white font-semibold py-3 px-4 rounded-lg hover:shadow-lg hover:from-amber-700 hover:to-amber-800 active:scale-95 transition-all duration-200"
          >
            Back to Home
          </Link>
          <Link
            href="/products"
            className="flex-1 bg-amber-200 text-amber-900 font-semibold py-3 px-4 rounded-lg hover:bg-amber-300 active:scale-95 transition-all duration-200"
          >
            Browse Products
          </Link>
        </div>

        {/* Search Suggestion */}
        <div className="mt-8 pt-6 border-t border-amber-200">
          <p className="text-amber-700 text-sm mb-3">
            <strong>Lost?</strong> Use our search to find what you're looking for:
          </p>
          <form className="flex gap-2" onSubmit={(e) => {
            e.preventDefault();
            const query = e.target.search.value;
            if (query) window.location.href = `/products?search=${encodeURIComponent(query)}`;
          }}>
            <input
              type="text"
              name="search"
              placeholder="Search products..."
              className="flex-1 px-4 py-2 bg-white border border-amber-300 rounded-lg text-amber-900 placeholder-amber-500/50 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent"
            />
            <button
              type="submit"
              className="bg-gradient-to-r from-amber-600 to-amber-700 text-white font-semibold px-6 py-2 rounded-lg hover:shadow-lg transition-all duration-200"
            >
              Search
            </button>
          </form>
        </div>

        {/* Footer Message */}
        <div className="mt-8 text-amber-700 text-xs">
          <p>
            📍 If you believe this is a mistake, please{' '}
            <Link href="/contact" className="text-amber-600 font-semibold hover:text-amber-700 underline">
              contact us
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
