/**
 * Public build metadata injected by `next.config.ts`. These values are
 * deliberately non-secret and safe to ship to the browser.
 */
const read = (raw: string | undefined, fallback: string): string => raw?.trim() || fallback;

export const BUILD_INFO = {
  branch: read(process.env.NEXT_PUBLIC_GIT_BRANCH, 'local'),
  sha: read(process.env.NEXT_PUBLIC_GIT_SHA, '--------'),
  next: read(process.env.NEXT_PUBLIC_NEXT_VERSION, '—'),
  ts: read(process.env.NEXT_PUBLIC_TS_VERSION, '—'),
} as const;

/** Long feature-branch names would crowd the 28px strip. */
export function shortBranch(branch: string, max = 18): string {
  return branch.length > max ? `${branch.slice(0, max - 1)}…` : branch;
}
