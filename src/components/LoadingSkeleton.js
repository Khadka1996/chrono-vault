'use client';

export const LoadingSkeleton = ({ count = 3, variant = 'card' }) => {
  if (variant === 'card') {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {Array(count)
          .fill(0)
          .map((_, i) => (
            <div key={i} className="bg-red-900/10 border border-red-700/50 rounded-lg overflow-hidden animate-pulse">
              <div className="bg-red-900/20 h-48"></div>
              <div className="p-4 space-y-3">
                <div className="h-4 bg-red-900/20 rounded w-3/4"></div>
                <div className="h-3 bg-red-900/20 rounded w-full"></div>
                <div className="h-3 bg-red-900/20 rounded w-2/3"></div>
                <div className="h-6 bg-red-900/20 rounded w-1/3 mt-3"></div>
              </div>
            </div>
          ))}
      </div>
    );
  }

  if (variant === 'list') {
    return (
      <div className="space-y-3">
        {Array(count)
          .fill(0)
          .map((_, i) => (
            <div key={i} className="p-4 bg-red-900/10 border border-red-700/50 rounded-lg animate-pulse">
              <div className="flex gap-4">
                <div className="w-20 h-20 bg-red-900/20 rounded"></div>
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-red-900/20 rounded w-1/3"></div>
                  <div className="h-3 bg-red-900/20 rounded w-full"></div>
                  <div className="h-3 bg-red-900/20 rounded w-1/2"></div>
                </div>
              </div>
            </div>
          ))}
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {Array(count)
        .fill(0)
        .map((_, i) => (
          <div key={i} className="h-6 bg-red-900/20 rounded animate-pulse"></div>
        ))}
    </div>
  );
};

export default LoadingSkeleton;
