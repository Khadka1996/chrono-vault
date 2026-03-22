'use client';

export default function AdminSkeleton() {
  return (
    <div className="min-h-screen bg-black text-red-50 font-sans antialiased">
      {/* Skeleton Background */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 -left-40 w-80 h-80 bg-red-600/10 rounded-full blur-3xl opacity-20" />
        <div className="absolute -bottom-40 -right-40 w-80 h-80 bg-red-900/10 rounded-full blur-3xl opacity-20" />
      </div>

      {/* Skeleton Layout */}
      <div className="flex min-h-screen">
        {/* Sidebar Skeleton */}
        <div className="hidden lg:block w-64 bg-black/80 border-r border-red-900/30 p-4">
          <div className="animate-pulse space-y-6">
            {/* Logo */}
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-red-900/30"></div>
              <div className="h-4 w-32 bg-red-900/30 rounded"></div>
            </div>
            
            {/* Profile */}
            <div className="space-y-3">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-full bg-red-900/30"></div>
                <div className="space-y-2">
                  <div className="h-3 w-24 bg-red-900/30 rounded"></div>
                  <div className="h-2 w-32 bg-red-900/30 rounded"></div>
                </div>
              </div>
            </div>

            {/* Menu Items */}
            {[...Array(6)].map((_, i) => (
              <div key={i} className="space-y-2">
                <div className="h-3 w-16 bg-red-900/30 rounded"></div>
                {[...Array(4)].map((_, j) => (
                  <div key={j} className="h-10 bg-red-900/20 rounded-lg"></div>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* Main Content Skeleton */}
        <div className="flex-1">
          {/* Topbar Skeleton */}
          <div className="sticky top-0 z-40 bg-black/60 backdrop-blur-xl border-b border-red-900/20 h-20">
            <div className="h-full flex items-center justify-between px-6">
              <div className="flex items-center space-x-4">
                <div className="h-4 w-32 bg-red-900/30 rounded animate-pulse"></div>
              </div>
              <div className="flex items-center space-x-4">
                <div className="h-10 w-64 bg-red-900/30 rounded-full animate-pulse"></div>
                <div className="h-10 w-10 bg-red-900/30 rounded-xl animate-pulse"></div>
                <div className="h-10 w-28 bg-red-900/30 rounded-full animate-pulse"></div>
              </div>
            </div>
          </div>

          {/* Content Skeleton */}
          <main className="p-8">
            <div className="max-w-7xl mx-auto">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="bg-black/40 border border-red-700/30 rounded-xl p-6">
                    <div className="h-4 w-24 bg-red-900/30 rounded mb-4 animate-pulse"></div>
                    <div className="h-8 w-16 bg-red-900/30 rounded mb-2 animate-pulse"></div>
                    <div className="h-3 w-20 bg-red-900/30 rounded animate-pulse"></div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {[...Array(2)].map((_, i) => (
                  <div key={i} className="bg-black/40 border border-red-700/30 rounded-xl p-6">
                    <div className="h-4 w-32 bg-red-900/30 rounded mb-4 animate-pulse"></div>
                    {[...Array(3)].map((_, j) => (
                      <div key={j} className="h-12 bg-red-900/20 rounded-lg mb-3 animate-pulse"></div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}