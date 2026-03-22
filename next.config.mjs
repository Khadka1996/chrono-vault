// next.config.mjs
import withSerwistInit from '@serwist/next';

const withSerwist = withSerwistInit({
  swSrc: 'src/sw.js',
  swDest: 'public/sw.js',
  // Disable Serwist during dev with Turbopack, enable for production builds
  disable: process.env.NODE_ENV !== 'production',
  cacheOnFrontEndNav: true,
  reloadOnOnline: true,
  skipWaiting: true,
  clientsClaim: true,
});

const nextConfig = {
  reactStrictMode: false, // Disabled for WebSocket testing - fix duplicate notifications
  images: {
    domains: ['localhost', '127.0.0.1'],
    remotePatterns: [
      {
        protocol: 'http',
        hostname: 'localhost',
        port: '5000',
        pathname: '/uploads/**',
      },
      {
        protocol: 'http',
        hostname: 'localhost',
        port: '5000',
        pathname: '/api/uploads/**',
      },
      {
        protocol: 'http',
        hostname: '127.0.0.1',
        port: '5000',
        pathname: '/uploads/**',
      },
      {
        protocol: 'http',
        hostname: '127.0.0.1',
        port: '5000',
        pathname: '/api/uploads/**',
      },
    ],
  },
  turbopack: {
    root: '/home/xettry/Desktop/Chronovault/chrono-vault-frontend',
  },
  experimental: {
    optimizePackageImports: ['lucide-react'],
  },
  compress: true,
  generateBuildId: async () => {
    return new Date().toISOString();
  },
  async rewrites() {
    return {
      beforeFiles: [
        {
          source: '/api/:path*',
          destination: 'http://localhost:5000/api/:path*',
        },
      ],
    };
  },
};

export default withSerwist(nextConfig);