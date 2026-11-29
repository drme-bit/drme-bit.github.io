'use client';
import { useSyncExternalStore } from 'react';

interface GithubStats {
  repos: number;
  followers: number;
  stars: number;
}

const CACHE_PREFIX = 'gh-stats:';

const memCache = new Map<string, GithubStats>();
const inflight = new Set<string>();
const listeners = new Set<() => void>();

function notify(): void {
  listeners.forEach((l) => l());
}

function readSession(username: string): GithubStats | null {
  try {
    if (typeof window === 'undefined') return null;
    const c = sessionStorage.getItem(CACHE_PREFIX + username);
    if (!c) return null;
    const parsed = JSON.parse(c) as Partial<GithubStats>;
    return {
      repos: Number(parsed.repos) || 0,
      followers: Number(parsed.followers) || 0,
      stars: Number(parsed.stars) || 0,
    };
  } catch {
    return null;
  }
}

function ensure(username: string): void {
  if (memCache.has(username) || inflight.has(username)) return;
  const fromSession = readSession(username);
  if (fromSession) {
    memCache.set(username, fromSession);
    notify();
    return;
  }
  inflight.add(username);
  Promise.all([
    fetch(`https://api.github.com/users/${username}`),
    fetch(`https://api.github.com/users/${username}/repos?per_page=100&type=owner`),
  ])
    .then(async ([userResponse, reposResponse]) => {
      if (!userResponse.ok || !reposResponse.ok) throw new Error('GitHub request failed');
      const user = (await userResponse.json()) as { public_repos?: number; followers?: number };
      const repos = (await reposResponse.json()) as { stargazers_count?: number }[];
      const stars = Array.isArray(repos)
        ? repos.reduce((sum, repo) => sum + (Number(repo.stargazers_count) || 0), 0)
        : 0;
      const s: GithubStats = {
        repos: Number(user.public_repos) || 0,
        followers: Number(user.followers) || 0,
        stars,
      };
      memCache.set(username, s);
      try {
        sessionStorage.setItem(CACHE_PREFIX + username, JSON.stringify(s));
      } catch {
        /* ignore */
      }
      notify();
    })
    .catch(() => {
      /* network error */
    })
    .finally(() => {
      inflight.delete(username);
    });
}

export default function useGithubStats(username: string): GithubStats | null {
  // Server snapshot is always null → hydration HTML matches;
  // client re-reads the cache right after hydration without an error.
  // getSnapshot returns the stable cached reference (never a fresh object,
  // or React loops forever re-rendering on each new snapshot).
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      ensure(username);
      return () => {
        listeners.delete(cb);
      };
    },
    () => memCache.get(username) ?? null,
    () => null,
  );
}
