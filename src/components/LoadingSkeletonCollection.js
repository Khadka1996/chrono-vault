'use client';

export const LoadingSkeletonCollection = ({ categoryCount = 3 }) => {
  return (
    <div className="space-y-16">
      {Array(categoryCount)
        .fill(0)
        .map((_, catIndex) => (
          <div key={catIndex} className="space-y-4">
            {/* Category Header Skeleton */}
            <div className="space-y-2 mb-6">
              <div className="h-7 bg-amber-900/20 rounded w-1/3 animate-pulse"></div>
              <div className="h-4 bg-amber-900/15 rounded w-1/2 animate-pulse"></div>
            </div>

            {/* Products Grid Skeleton - 5 columns */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5">
              {Array(5)
                .fill(0)
                .map((_, prodIndex) => (
                  <div
                    key={prodIndex}
                    className="bg-amber-900/20 border border-amber-700/30 rounded-lg overflow-hidden animate-pulse"
                  >
                    {/* Image Skeleton */}
                    <div className="w-full aspect-square bg-amber-900/30"></div>

                    {/* Content Skeleton */}
                    <div className="p-3 space-y-2">
                      {/* Category Tag Skeleton */}
                      <div className="h-3 bg-amber-900/20 rounded w-2/5"></div>

                      {/* Title Skeleton */}
                      <div className="space-y-1.5">
                        <div className="h-3 bg-amber-900/20 rounded w-full"></div>
                        <div className="h-3 bg-amber-900/20 rounded w-4/5"></div>
                      </div>

                      {/* Rating Skeleton */}
                      <div className="h-2.5 bg-amber-900/20 rounded w-1/3"></div>

                      {/* Buttons Skeleton */}
                      <div className="flex gap-1.5 mt-2.5">
                        <div className="flex-1 h-8 bg-amber-900/20 rounded"></div>
                        <div className="w-8 h-8 bg-amber-900/20 rounded"></div>
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        ))}
    </div>
  );
};

export default LoadingSkeletonCollection;
