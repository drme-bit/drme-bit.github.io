'use client';

import { useEffect, useState } from 'react';
import useGithubStats from '@/shared/hooks/useGithubStats';
import {
  buildHeatmapData,
  computeCurrentStreak,
  fetchContributionCounts,
} from '@/features/about/lib/github';

type ContributionStats = { total: number; streak: number };

let cachedContributions: ContributionStats | null = null;
let pendingContributions: Promise<ContributionStats> | null = null;

function loadContributions(username: string): Promise<ContributionStats> {
  if (cachedContributions) return Promise.resolve(cachedContributions);
  if (pendingContributions) return pendingContributions;

  pendingContributions = fetchContributionCounts(username).then(({ counts, yearMax }) => {
    const heatmap = buildHeatmapData(counts, yearMax);
    cachedContributions = {
      total: heatmap.total,
      streak: computeCurrentStreak(heatmap.counts),
    };
    pendingContributions = null;
    return cachedContributions;
  });

  return pendingContributions;
}

/** One read model for the status bar; fetching/caching stays out of the view. */
export function useGithubSummary(username: string) {
  const stats = useGithubStats(username);
  const [contributions, setContributions] = useState<ContributionStats | null>(cachedContributions);

  useEffect(() => {
    let alive = true;
    loadContributions(username).then((data) => {
      if (alive) setContributions(data);
    });
    return () => {
      alive = false;
    };
  }, [username]);

  return { stats, contributions };
}

export const formatMetric = (value?: number) =>
  value == null ? '—' : new Intl.NumberFormat('en-US').format(value);
