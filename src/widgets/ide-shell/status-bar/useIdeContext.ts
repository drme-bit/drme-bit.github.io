'use client';

import { useMemo, useSyncExternalStore } from 'react';
import { useNav, type NavLeaf } from '@/app/providers/NavProvider';
import { GLOBAL_NAV, HOME_SECTION_IDS } from '@/shared/config/navConfig';
import { BUILD_INFO, shortBranch } from './buildInfo';

type SectionRef = { label: string; targetId: string };
type SectionRange = SectionRef & { top: number; bottom: number; height: number };
type Reading = { id: string; label: string; progress: number };

/** The "reading line" sits slightly above the viewport middle — the same
    spot the eye tracks while scrolling. Sections are resolved from it, and
    `read` is how far the line has moved through the current section. */
const READ_LINE_RATIO = 0.35;

const HOME_GROUP = GLOBAL_NAV.find((item) => item.id === 'home');
const HOME_CHILDREN = HOME_GROUP?.type === 'group' ? HOME_GROUP.children : [];
// `pageConfig` is cleared on the home route, so the bar must not depend on it.
const READ_SECTION_IDS = [...HOME_SECTION_IDS, 'blog'] as const;
const FALLBACK_SECTIONS: SectionRef[] = READ_SECTION_IDS.map((id) => {
  const link = HOME_CHILDREN.find(
    (item) => item.type === 'section' && item.targetId === id,
  );
  return { label: link?.label ?? id, targetId: id };
});

function subscribe(onChange: () => void): () => void {
  window.addEventListener('scroll', onChange, { passive: true });
  window.addEventListener('resize', onChange, { passive: true });
  return () => {
    window.removeEventListener('scroll', onChange);
    window.removeEventListener('resize', onChange);
  };
}

function resolveSectionElement(targetId: string): HTMLElement | null {
  // Home links use `id`, project pages prefix their DOM ids with `section-`.
  return document.getElementById(targetId) ?? document.getElementById(`section-${targetId}`);
}

function reading(sections: SectionRef[], fallbackLabel: string, fallbackId: string): Reading {
  if (typeof document === 'undefined') {
    return { id: fallbackId, label: fallbackLabel, progress: 0 };
  }

  const scrollY = window.scrollY;
  const line = scrollY + window.innerHeight * READ_LINE_RATIO;
  const ranges: SectionRange[] = [];

  for (const section of sections) {
    const el = resolveSectionElement(section.targetId);
    if (!el) continue;
    const top = el.getBoundingClientRect().top + scrollY;
    const height = el.offsetHeight;
    if (height > 0) ranges.push({ ...section, top, bottom: top + height, height });
  }

  if (!ranges.length) return { id: fallbackId, label: fallbackLabel, progress: 0 };

  // A blog post can live inside the projects section — prefer the smallest
  // range containing the line, then the last section above it in the gaps.
  const containing = ranges
    .filter((range) => line >= range.top && line < range.bottom)
    .sort((a, b) => a.height - b.height);
  const previous = ranges
    .filter((range) => range.top <= line)
    .sort((a, b) => a.top - b.top)
    .pop();
  const current = containing[0] ?? previous ?? ranges[0];

  const ratio = Math.min(1, Math.max(0, (line - current.top) / current.height));
  return {
    id: current.targetId,
    label: current.label.toLowerCase(),
    progress: Math.round(ratio * 100),
  };
}

/** Where the user is: current section, progress through it, running revision. */
export function useIdeContext() {
  const { active, pageConfig } = useNav();

  const sections = useMemo<SectionRef[]>(() => {
    const fromPage = (pageConfig?.contextItems ?? [])
      .filter((item): item is Extract<NavLeaf, { type: 'section' }> =>
        item.type === 'section' && Boolean(item.targetId),
      )
      .map((item) => ({ label: item.label, targetId: item.targetId }));
    return fromPage.length ? fromPage : FALLBACK_SECTIONS;
  }, [pageConfig?.contextItems]);

  const fallbackId = active.routeId ?? '';
  const fallbackLabel = fallbackId.toLowerCase() || 'portfolio';
  const snapshot = useSyncExternalStore(
    subscribe,
    () => {
      const { id, label, progress } = reading(sections, fallbackLabel, fallbackId);
      return `${id}|${label}|${progress}`;
    },
    () => `${fallbackId}|${fallbackLabel}|0`,
  );
  const [id, label, rawProgress] = snapshot.split('|');

  return {
    sectionId: id,
    section: label,
    progress: Number(rawProgress),
    revision: `${shortBranch(BUILD_INFO.branch)}@${BUILD_INFO.sha}`,
    sha: BUILD_INFO.sha,
  };
}
