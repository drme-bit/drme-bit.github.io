'use client';

import { useMemo, useSyncExternalStore } from 'react';
import { useNav, type NavLeaf } from '@/app/providers/NavProvider';
import { GLOBAL_NAV, HOME_SECTION_IDS } from '@/shared/config/navConfig';
import { BUILD_INFO, shortBranch } from './buildInfo';
import {
  parseReading,
  readProgress,
  serializeReading,
  subscribeToViewport,
  type ReadingFallback,
  type SectionRef,
} from './readModel';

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
  const fallback: ReadingFallback = {
    id: fallbackId,
    label: fallbackId.toLowerCase() || 'portfolio',
  };
  const snapshot = useSyncExternalStore(
    subscribeToViewport,
    () => serializeReading(readProgress(sections, fallback)),
    () => serializeReading({ ...fallback, progress: 0 }),
  );
  const { id, label, progress } = parseReading(snapshot);

  return {
    sectionId: id,
    section: label,
    progress,
    revision: `${shortBranch(BUILD_INFO.branch)}@${BUILD_INFO.sha}`,
    sha: BUILD_INFO.sha,
  };
}
