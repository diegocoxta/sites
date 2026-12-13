import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // AGENTS.md is hand-maintained (CLAUDE.md symlinks to it); don't auto-generate.
  agentRules: false,
  async redirects() {
    const host = [{ type: 'host' as const, value: 'diegocosta.com.br' }];

    return [
      { source: '/uses', has: host, destination: 'https://diegocoxta.com/uses', permanent: true },
      {
        source: '/uses/:locale(pt|en|es)',
        has: host,
        destination: 'https://diegocoxta.com/:locale/uses',
        permanent: true,
      },
    ];
  },
  images: {
    minimumCacheTTL: 2678400,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'i.discogs.com',
      },
      {
        protocol: 'https',
        hostname: 'avatars.githubusercontent.com',
      },
      {
        protocol: 'https',
        hostname: 'a.ltrbxd.com',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      {
        protocol: 'https',
        hostname: 'assets.hardcover.app',
      },
      {
        protocol: 'https',
        hostname: 'lastfm-img.freetls.fastly.net',
      },
      {
        protocol: 'https',
        hostname: 'cdn-images.dzcdn.net',
      },
    ],
  },
};

export default nextConfig;
