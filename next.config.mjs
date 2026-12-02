/** @type {import('next').NextConfig} */
const BACKEND_URL = process.env.BACKEND_URL ?? 'http://127.0.0.1:8000'

// On Vercel the localhost fallback would silently break every /api/* call and
// server-side fetch, so fail the build instead.
if (process.env.VERCEL && !process.env.BACKEND_URL) {
  throw new Error('BACKEND_URL must be set on Vercel (e.g. https://vara-be.fly.dev)')
}

const nextConfig = {
  eslint: {
    // Lint is enforced via `pnpm lint` and the lint-staged pre-commit hook,
    // not the production build.
    ignoreDuringBuilds: true,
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
      '@tanstack/react-query',
      'react-hook-form',
      'date-fns',
      'lodash',
    ],
  },
  async rewrites() {
    return {
      beforeFiles: [
        // Everything under /api/* goes to the Rust backend EXCEPT:
        //  - /api/wallet/demo-topup — dev-only ledger top-up handled by Next.js.
        //    Hard-gated to non-prod; no BE endpoint needed.
        // Everything else — auth, campaigns (incl. toggle-status), ad-groups
        // (incl. toggle-status), ads, assets, creatives, onboarding,
        // wallet, ssp/* (incl. integration-status) — is served by the Rust backend.
        {
          source: '/api/:path((?!wallet/demo-topup(?:/|$)).*)',
          destination: `${BACKEND_URL}/api/:path`,
        },
      ],
    }
  },
}

export default nextConfig
