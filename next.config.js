/** @type {import('next').NextConfig} */
module.exports = {
  reactStrictMode: true,
  images: {
    // Disable optimization in development to avoid private IP warnings
    unoptimized: process.env.NODE_ENV === 'development',
    // Allow common S3 hostnames and an explicit bucket hostname used in errors
    remotePatterns: [
      {
        protocol: 'http',
        hostname: 'localhost',
        port: '5000'
      },
      {
        protocol: 'https',
        hostname: '**.s3.amazonaws.com'
      },
      {
        protocol: 'https',
        hostname: '**.s3.*.amazonaws.com'
      },
      {
        protocol: 'https',
        hostname: 'chronovault-images.s3.us-east-1.amazonaws.com'
      },
      // Allow CloudFront if you use a CDN domain
      {
        protocol: 'https',
        hostname: '**.cloudfront.net'
      }
    ]
  }
};
