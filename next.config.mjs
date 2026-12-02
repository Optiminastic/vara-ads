/** @type {import('next').NextConfig} */
const BACKEND_URL = process.env.BACKEND_URL ?? 'http://127.0.0.1:8000'

const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  experimental: {
    // Client router cache: re-entering a page within these windows reuses the
    // already-rendered RSC payload instead of refetching from the Rust backend.
    staleTimes: {
      dynamic: 30,
      static: 180,
    },
    // Tree-shake heavy barrel imports — speeds up dev compile and prod bundle.
    optimizePackageImports: [
      "@tanstack/react-query",
      "react-hook-form",
      "date-fns",
      "lodash",
    ],
  },
  async rewrites() {
    return {
      beforeFiles: [
        // Everything under /api/* goes to the Rust backend EXCEPT /api/auth/*,
        // which Better Auth's catch-all route handles inside Next.js. The
        // negative lookahead in the source pattern is what excludes `auth/…`.
        {
          source: '/api/:path((?!auth(?:/|$)).*)',
          destination: `${BACKEND_URL}/api/:path`,
        },
      ],
    }
  },
}

export default nextConfig
