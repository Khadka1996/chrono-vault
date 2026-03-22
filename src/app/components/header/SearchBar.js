// coincollection/src/app/components/header/SearchBar.js
'use client';

import { Search, X } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';

export default function SearchBar({ className = "" }) {
  const [query, setQuery] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const searchRef = useRef(null);
  const router = useRouter();

  // Recent searches from localStorage
  const [recentSearches, setRecentSearches] = useState([]);

  useEffect(() => {
    const saved = localStorage.getItem('recentSearches');
    if (saved) {
      setRecentSearches(JSON.parse(saved));
    }
  }, []);

  // Close suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (query.trim()) {
      // Save to recent searches
      const updated = [query, ...recentSearches.filter(s => s !== query)].slice(0, 5);
      setRecentSearches(updated);
      localStorage.setItem('recentSearches', JSON.stringify(updated));
      
      // Navigate to search results
      router.push(`/search?q=${encodeURIComponent(query)}`);
      setShowSuggestions(false);
    }
  };

  const clearSearch = () => {
    setQuery('');
    setShowSuggestions(false);
  };

  const removeRecent = (searchToRemove) => {
    const updated = recentSearches.filter(s => s !== searchToRemove);
    setRecentSearches(updated);
    localStorage.setItem('recentSearches', JSON.stringify(updated));
  };

  const popularSearches = ['Roman coins', 'Gold sovereign', 'Ancient Greek', 'Silver coins', 'Medieval'];

  return (
    <div ref={searchRef} className={`relative ${className}`}>
      <form onSubmit={handleSearch} className="relative">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setShowSuggestions(true)}
          placeholder="Search coins, artifacts, collectibles..."
          className="w-full px-5 py-3 pl-12 pr-10 rounded-xl bg-amber-800/50 border border-amber-700 text-amber-50 placeholder-amber-300 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all"
          aria-label="Search collectibles"
        />
        
        <Search className="absolute left-4 top-3.5 w-5 h-5 text-amber-400" />
        
        {query && (
          <button
            type="button"
            onClick={clearSearch}
            className="absolute right-3 top-3.5 p-1 rounded-lg hover:bg-amber-700/50 transition-colors"
            aria-label="Clear search"
          >
            <X size={16} />
          </button>
        )}
      </form>

      {/* Search Suggestions */}
      {showSuggestions && (
        <div className="absolute top-full mt-2 w-full bg-gradient-to-b from-amber-900 to-amber-950 rounded-xl shadow-2xl border border-amber-700 overflow-hidden z-50">
          {/* Recent Searches */}
          {recentSearches.length > 0 && (
            <div className="p-4 border-b border-amber-800">
              <h3 className="text-sm font-semibold text-amber-300 mb-3">Recent Searches</h3>
              <div className="space-y-2">
                {recentSearches.map((search, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-2.5 rounded-lg hover:bg-amber-800/50 transition-colors group"
                  >
                    <button
                      onClick={() => {
                        setQuery(search);
                        handleSearch({ preventDefault: () => {} });
                      }}
                      className="flex-1 text-left text-amber-200 hover:text-amber-100"
                    >
                      {search}
                    </button>
                    <button
                      onClick={() => removeRecent(search)}
                      className="p-1 opacity-0 group-hover:opacity-100 hover:bg-amber-700 rounded transition-opacity"
                      aria-label="Remove"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Popular Searches */}
          <div className="p-4">
            <h3 className="text-sm font-semibold text-amber-300 mb-3">Popular Now</h3>
            <div className="flex flex-wrap gap-2">
              {popularSearches.map((search) => (
                <button
                  key={search}
                  onClick={() => {
                    setQuery(search);
                    handleSearch({ preventDefault: () => {} });
                  }}
                  className="px-3 py-1.5 text-sm bg-amber-800/50 hover:bg-amber-700/50 rounded-full border border-amber-700/50 transition-colors"
                >
                  {search}
                </button>
              ))}
            </div>
          </div>

          {/* Quick Categories */}
          <div className="p-4 border-t border-amber-800 bg-amber-900/30">
            <div className="grid grid-cols-2 gap-2">
              {['Ancient', 'Gold', 'Silver', 'World'].map((cat) => (
                <button
                  key={cat}
                  onClick={() => {
                    setQuery(cat);
                    handleSearch({ preventDefault: () => {} });
                  }}
                  className="px-3 py-2 text-sm text-center bg-amber-800/30 hover:bg-amber-800/50 rounded-lg border border-amber-800/50 transition-colors"
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}