/** @type {import('next').NextConfig} */
const nextConfig = {
  // Server mode (no static export): API routes run as Netlify Functions, the proxy as an Edge Function.
  images: { unoptimized: true },
  reactStrictMode: true,
  poweredByHeader: false,
  serverExternalPackages: ['mongodb'],
  async redirects() {
    return [
      // Timetable Studio was removed: old links go to the Study Hub
      { source: '/studio', destination: '/home', permanent: true },
      { source: '/studio/:path*', destination: '/home', permanent: true },
      // Hindi notes were removed
      { source: '/notes', destination: '/home', permanent: true },
      { source: '/notes/:path*', destination: '/home', permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Permissions-Policy', value: 'camera=(self), microphone=(), geolocation=()' },
        ],
      },
      { source: '/sw.js', headers: [{ key: 'Cache-Control', value: 'no-cache' }] },
    ];
  },
};

export default nextConfig;
