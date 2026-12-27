import { readFileSync } from 'node:fs';
import { parseEnv } from 'node:util';
import type { NextConfig } from 'next';
import { PHASE_DEVELOPMENT_SERVER } from 'next/constants';

export default function nextConfig(phase: string): NextConfig {
  // Only the public OAuth client ID is shared across builds.
  const env = {
    NEXT_PUBLIC_GOOGLE_CLIENT_ID:
      process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID?.trim() ||
      parseEnv(readFileSync('.env.example', 'utf8')).NEXT_PUBLIC_GOOGLE_CLIENT_ID,
  };

  if (phase === PHASE_DEVELOPMENT_SERVER) {
    return {
      env,
      async rewrites() {
        return [{ source: '/api/:path*', destination: 'https://tasknael.onrender.com/:path*' }];
      },
    };
  }
  return { output: 'export', env };
}
