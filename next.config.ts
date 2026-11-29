import type { NextConfig } from 'next';
import path from 'path';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

/** Build-time metadata for the IDE status strip. Never secrets — all public. */
function git(...args: string[]): string {
  try {
    return execFileSync('git', args, {
      cwd: process.cwd(),
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
  } catch {
    return '';
  }
}

function cleanVersion(value?: string): string {
  return value?.replace(/^[^\d]*/, '') ?? '';
}

let manifest: {
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
} = {};
try {
  manifest = JSON.parse(readFileSync(path.resolve(process.cwd(), 'package.json'), 'utf8'));
} catch {}

const nextConfig: NextConfig = {
  env: {
    NEXT_PUBLIC_GIT_BRANCH: git('rev-parse', '--abbrev-ref', 'HEAD'),
    NEXT_PUBLIC_GIT_SHA: git('rev-parse', '--short', 'HEAD'),
    NEXT_PUBLIC_NEXT_VERSION: cleanVersion(manifest.dependencies?.next),
    NEXT_PUBLIC_TS_VERSION: cleanVersion(manifest.devDependencies?.typescript),
  },
  turbopack: {
    root: path.resolve(process.cwd()),
  },
  sassOptions: {
    loadPaths: [path.resolve('./src')],
  },
  images: {
    qualities: [75, 80, 85, 90],
  },
  experimental: {
    optimizePackageImports: ['react-icons', 'lucide-react', 'motion'],
  },
};

export default nextConfig;
