export const dynamic = 'force-dynamic';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

async function fetchLiveAuctions() {
  try {
    const res = await fetch(`${API_BASE}/auctions/live`, { cache: 'no-store' });
    const json = await res.json();
    if (!res.ok) {
      throw new Error(json?.message || `HTTP ${res.status}`);
    }
    return Array.isArray(json.data) ? json.data : [];
  } catch (err) {
    console.error('Failed to fetch live auctions server-side:', err);
    return { error: err.message || 'Failed to fetch auctions' };
  }
}

export default async function Page() {
  const result = await fetchLiveAuctions();

  if (result && result.error) {
    return (
      <div className="min-h-screen bg-amber-950 p-8">
        <div className="max-w-7xl mx-auto">
          <div className="bg-gradient-to-br from-amber-900/40 to-amber-800/20 backdrop-blur-sm rounded-2xl border border-amber-700/50 p-8">
            <h1 className="text-3xl font-bold text-amber-100 mb-6 flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-amber-600 to-amber-500 rounded-lg">
                <svg className="w-6 h-6 text-amber-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              Live Auctions Error
            </h1>
            <div className="p-4 bg-gradient-to-r from-amber-800/30 to-amber-700/20 rounded-lg border border-amber-700/50">
              <div className="text-amber-300 text-lg font-medium">{result.error}</div>
              <p className="text-amber-400 mt-2">Please try refreshing the page or contact support if the issue persists.</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const auctions = result;

  const formatCurrency = (amount, currency = 'USD') => {
    const currencySymbols = {
      'USD': '$',
      'EUR': '€',
      'GBP': '£',
      'NPR': 'Rs.',
      'INR': '₹'
    };
    const symbol = currencySymbols[currency] || currency;
    return `${symbol}${amount?.toLocaleString() || '0'}`;
  };

  const getCategoryLink = (category) => {
    if (!category) return '/products';
    if (category.slug) return `/category/${category.slug}`;
    return `/category/${category.name.toLowerCase().replace(/\s+/g, '-')}`;
  };

  const calculateTimeLeft = (endTime) => {
    if (!endTime) return 'N/A';
    const end = new Date(endTime).getTime();
    const now = Date.now();
    const diff = Math.max(0, end - now);
    
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    
    if (days > 0) return `${days}d ${hours}h`;
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m left`;
  };

  return (
    <div className="min-h-screen bg-amber-950">
      {/* Hero Header */}
      <div className="bg-gradient-to-r from-amber-900 to-amber-800/80 border-b border-amber-700/50">
        <div className="max-w-7xl mx-auto px-6 py-12">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-amber-700/20 to-amber-600/20 backdrop-blur-sm rounded-full border border-amber-600/30 mb-4">
                <div className="w-2 h-2 bg-amber-400 rounded-full animate-ping" />
                <span className="text-sm font-medium text-amber-300">Live Now</span>
              </div>
              
              <h1 className="text-4xl md:text-5xl font-bold text-amber-50 mb-4">
                Live <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-amber-300 to-amber-200">Auctions</span>
              </h1>
              <p className="text-lg text-amber-200/70 max-w-2xl">
                Bid in real-time on exclusive historical artifacts and rare collectibles. Join the action before time runs out!
              </p>
            </div>
            
            <div className="bg-gradient-to-br from-amber-900/40 to-amber-800/20 backdrop-blur-sm rounded-xl border border-amber-700/50 p-6 min-w-[200px]">
              <div className="text-center">
                <div className="text-3xl font-bold text-amber-300 mb-1">
                  {auctions?.length || 0}
                </div>
                <div className="text-sm text-amber-400">Active Auctions</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {(!auctions || auctions.length === 0) ? (
          <div className="text-center py-16">
            <div className="inline-flex flex-col items-center gap-6 p-10 bg-gradient-to-br from-amber-900/30 to-amber-800/10 backdrop-blur-sm rounded-2xl border border-amber-700/50 max-w-md mx-auto">
              <div className="w-24 h-24 bg-gradient-to-br from-amber-800/30 to-amber-700/20 rounded-full flex items-center justify-center">
                <svg className="w-12 h-12 text-amber-600/50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <h3 className="text-2xl font-bold text-amber-100 mb-3">No Live Auctions</h3>
                <p className="text-amber-400 mb-8 max-w-sm">
                  There are no active auctions at the moment. Check back soon or browse our upcoming auctions.
                </p>
              </div>
              <a 
                href="/auctions/scheduled" 
                className="px-8 py-3 bg-gradient-to-r from-amber-800 to-amber-700 text-amber-50 rounded-lg hover:from-amber-700 hover:to-amber-600 transition-all font-medium"
              >
                View Upcoming Auctions
              </a>
            </div>
          </div>
        ) : (
          <>
            {/* Stats Bar */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
              <div className="bg-gradient-to-br from-amber-900/40 to-amber-800/20 backdrop-blur-sm rounded-xl border border-amber-700/50 p-4 text-center">
                <div className="text-2xl font-bold text-amber-300 mb-1">
                  {auctions.reduce((sum, a) => sum + (a.auction?.bidsCount || 0), 0).toLocaleString()}
                </div>
                <div className="text-sm text-amber-400">Total Bids</div>
              </div>
              
              <div className="bg-gradient-to-br from-amber-900/40 to-amber-800/20 backdrop-blur-sm rounded-xl border border-amber-700/50 p-4 text-center">
                <div className="text-2xl font-bold text-amber-300 mb-1">
                  {auctions.reduce((sum, a) => sum + (a.auction?.viewCount || 0), 0).toLocaleString()}
                </div>
                <div className="text-sm text-amber-400">Total Views</div>
              </div>
              
              <div className="bg-gradient-to-br from-amber-900/40 to-amber-800/20 backdrop-blur-sm rounded-xl border border-amber-700/50 p-4 text-center">
                <div className="text-2xl font-bold text-amber-300 mb-1">
                  {formatCurrency(Math.max(...auctions.map(a => a.auction?.startPrice || 0)))}
                </div>
                <div className="text-sm text-amber-400">Highest Bid</div>
              </div>
              
              <div className="bg-gradient-to-br from-amber-900/40 to-amber-800/20 backdrop-blur-sm rounded-xl border border-amber-700/50 p-4 text-center">
                <div className="text-2xl font-bold text-amber-300 mb-1">
                  {auctions.filter(a => {
                    const end = new Date(a.auction?.endTime).getTime();
                    return end - Date.now() < 3600000; // Less than 1 hour
                  }).length}
                </div>
                <div className="text-sm text-amber-400">Ending Soon</div>
              </div>
            </div>

            {/* Auctions Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {auctions.map(product => {
                const image = product.primaryImage;
                const imageKey = image && typeof image === 'object' ? (image.key || image.url || image.thumbnail) : image;
                const timeLeft = calculateTimeLeft(product.auction?.endTime);
                const isEndingSoon = product.auction?.endTime && 
                  (new Date(product.auction.endTime).getTime() - Date.now()) < 3600000; // Less than 1 hour
                
                return (
                  <a 
                    key={product._id} 
                    href={`/auctions/${product._id}`}
                    className="group block bg-gradient-to-br from-amber-900/40 to-amber-800/20 backdrop-blur-sm rounded-2xl border border-amber-700/50 overflow-hidden hover:shadow-2xl hover:shadow-amber-900/10 hover:border-amber-600/50 transition-all duration-300"
                  >
                    {/* Image Container */}
                    <div className="relative h-64 overflow-hidden">
                      {imageKey ? (
                        <img 
                          src={imageKey} 
                          alt={product.title} 
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-amber-800 to-amber-700">
                          <svg className="w-16 h-16 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                        </div>
                      )}
                      
                      {/* Time Badge */}
                      <div className="absolute top-4 left-4">
                        <div className={`px-3 py-1.5 rounded-lg border backdrop-blur-sm flex items-center gap-2 ${
                          isEndingSoon 
                            ? 'bg-amber-500/20 text-amber-300 border-amber-500/40' 
                            : 'bg-gradient-to-r from-amber-600/20 to-amber-500/20 text-amber-300 border-amber-600/40'
                        }`}>
                          <div className="w-2 h-2 bg-current rounded-full animate-pulse" />
                          <span className="text-xs font-bold">{isEndingSoon ? 'ENDING SOON' : 'LIVE NOW'}</span>
                        </div>
                      </div>
                      
                      {/* Time Left Overlay */}
                      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 to-transparent p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <svg className="w-4 h-4 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <span className="text-sm text-amber-300">Ends in:</span>
                          </div>
                          <div className="text-lg font-bold font-mono text-amber-300">
                            {timeLeft}
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    {/* Content */}
                    <div className="p-6">
                      {/* Category */}
                      {product.category?.name && (
                        <a href={getCategoryLink(product.category)} className="flex items-center gap-2 mb-3 hover:opacity-80 transition-opacity">
                          <div className="w-2 h-2 bg-amber-400 rounded-full" />
                          <span className="text-xs text-amber-400 font-medium uppercase tracking-wide">
                            {product.category.name}
                          </span>
                        </a>
                      )}
                      
                      {/* Title */}
                      <h3 className="text-lg font-bold text-amber-100 mb-3 line-clamp-2 group-hover:text-amber-50 transition-colors">
                        {product.title}
                      </h3>
                      
                      {/* Stats */}
                      <div className="flex items-center justify-between text-sm text-amber-400 mb-4">
                        <div className="flex items-center gap-4">
                          <div className="flex items-center gap-1">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                            </svg>
                            <span>{product.auction?.bidsCount || 0} bids</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.522 5 10 5s6.268 2.943 7.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 16.057.458 12z" />
                            </svg>
                            <span>{product.auction?.viewCount?.toLocaleString() || 0} views</span>
                          </div>
                        </div>
                      </div>
                      
                      {/* Price & Bid Button */}
                      <div className="flex items-center justify-between pt-4 border-t border-amber-800/50">
                        <div>
                          <div className="text-sm text-amber-400 mb-1">Current Bid</div>
                          <div className="text-2xl font-bold text-amber-100">
                            {formatCurrency(product.auction?.startPrice || 0, product.currency)}
                          </div>
                        </div>
                        <div className="px-4 py-2 bg-gradient-to-r from-amber-600 to-amber-500 text-amber-950 font-semibold rounded-lg group-hover:from-amber-500 group-hover:to-amber-400 transition-all">
                          Place Bid
                        </div>
                      </div>
                    </div>
                  </a>
                );
              })}
            </div>

            {/* Info Section */}
            <div className="mt-12 pt-8 border-t border-amber-800/50">
              <div className="grid md:grid-cols-3 gap-6">
                <div className="flex items-start gap-4 p-6 bg-gradient-to-br from-amber-900/20 to-amber-800/10 backdrop-blur-sm rounded-xl border border-amber-700/30">
                  <div className="p-3 bg-gradient-to-br from-amber-800/40 to-amber-700/30 rounded-lg">
                    <svg className="w-6 h-6 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                    </svg>
                  </div>
                  <div>
                    <h4 className="font-bold text-amber-50 mb-2">Secure Bidding</h4>
                    <p className="text-sm text-amber-400">All auctions are protected by ChronoVault's secure bidding system and authentication guarantee.</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-4 p-6 bg-gradient-to-br from-amber-900/20 to-amber-800/10 backdrop-blur-sm rounded-xl border border-amber-700/30">
                  <div className="p-3 bg-gradient-to-br from-amber-800/40 to-amber-700/30 rounded-lg">
                    <svg className="w-6 h-6 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div>
                    <h4 className="font-bold text-amber-50 mb-2">Real-Time Updates</h4>
                    <p className="text-sm text-amber-400">Watch bids come in live. All auctions update in real-time with 5-minute extensions on late bids.</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-4 p-6 bg-gradient-to-br from-amber-900/20 to-amber-800/10 backdrop-blur-sm rounded-xl border border-amber-700/30">
                  <div className="p-3 bg-gradient-to-br from-amber-800/40 to-amber-700/30 rounded-lg">
                    <svg className="w-6 h-6 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div>
                    <h4 className="font-bold text-amber-50 mb-2">Authenticity Guaranteed</h4>
                    <p className="text-sm text-amber-400">Every auction item is professionally verified and comes with a certificate of authenticity.</p>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}