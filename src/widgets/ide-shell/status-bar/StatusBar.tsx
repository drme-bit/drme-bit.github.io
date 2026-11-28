'use client';

import { FiArrowUpRight, FiGithub } from '@/shared/ui/Icon';
import { profile } from '@/entities/profile';
import { formatMetric, useGithubSummary } from './githubMetrics';
import { useVisualToken } from './useVisualToken';

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <span className="inline-flex shrink-0 items-baseline gap-1 whitespace-nowrap">
      <span className="text-[var(--text-ghost)]">{label}</span>
      <span className="tabular-nums text-[var(--text-secondary)]">{value}</span>
    </span>
  );
}

/** Flat IDE status strip. It spans the viewport but sits below the dock in z-order. */
export function StatusBar() {
  const { stats, contributions } = useGithubSummary(profile.githubUsername);
  const token = useVisualToken();

  return (
    <div
      role="status"
      aria-label="GitHub status"
      className="fixed inset-x-0 bottom-0 z-[1000] flex h-[var(--bottom-bar-height)] items-center gap-3 bg-[var(--bg)] px-2 pb-[env(safe-area-inset-bottom,0px)] font-mono text-[10px] leading-none text-[var(--text-secondary)] max-[767px]:gap-2 sm:px-3"
    >
      <span className="flex shrink-0 items-center gap-1.5 text-[var(--text-dim)]">
        <FiGithub size={12} aria-hidden="true" />
        <span className="max-[767px]:hidden">@{profile.githubUsername}</span>
      </span>

      <div className="flex min-w-0 flex-1 items-center gap-4 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden max-[767px]:gap-3">
        <Metric label="repos" value={formatMetric(stats?.repos)} />
        <Metric label="followers" value={formatMetric(stats?.followers)} />
        <Metric label="stars" value={formatMetric(stats?.stars)} />
        <Metric label="contrib" value={formatMetric(contributions?.total)} />
        <Metric
          label="streak"
          value={contributions == null ? '—' : `${contributions.streak}d`}
        />
      </div>

      <span
        aria-hidden="true"
        data-visual-token={token}
        className="inline-flex shrink-0 items-center gap-1.5 text-[var(--text-ghost)]"
      >
        <span>sha</span>
        <span className="hidden min-[480px]:inline">{token}</span>
        <span className="min-[480px]:hidden">{token.slice(0, 6)}</span>
      </span>

      <a
        href={`https://github.com/${profile.githubUsername}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Open ${profile.githubUsername} on GitHub`}
        className="inline-flex shrink-0 text-[var(--text-dim)] transition-colors hover:text-[var(--text)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--geist-focus)]"
      >
        <FiArrowUpRight size={13} aria-hidden="true" />
      </a>
    </div>
  );
}

export default StatusBar;
