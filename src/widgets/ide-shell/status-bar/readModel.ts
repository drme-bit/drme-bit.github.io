export type SectionRef = { label: string; targetId: string };
export type Reading = { id: string; label: string; progress: number };
export type ReadingFallback = { id: string; label: string };

/** The "reading line" sits slightly above the viewport middle — the same
    spot the eye tracks while scrolling. Sections are resolved from it, and
    `read` is how far the line has moved through the current section. */
const READ_LINE_RATIO = 0.35;

type SectionRange = SectionRef & { top: number; bottom: number; height: number };

export function subscribeToViewport(onChange: () => void): () => void {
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

/** Resolve the current section and progress through it from one reading line,
    so the two values can never disagree. */
export function readProgress(sections: SectionRef[], fallback: ReadingFallback): Reading {
  if (typeof document === 'undefined') return { ...fallback, progress: 0 };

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

  if (!ranges.length) return { ...fallback, progress: 0 };

  const first = ranges.reduce((earliest, range) =>
    range.top < earliest.top ? range : earliest,
  );
  const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  const pageProgress = Math.round(Math.min(1, Math.max(0, scrollY / maxScroll)) * 100);

  if (line < first.top) {
    if (!fallback.id || fallback.id === 'home') {
      return { id: 'hero', label: 'hero', progress: pageProgress };
    }
    return { ...fallback, progress: pageProgress };
  }

  // A blog post can live inside the projects section — prefer the smallest
  // range containing the line, then the last section above it in the gaps.
  const containing = ranges
    .filter((range) => line >= range.top && line < range.bottom)
    .sort((a, b) => a.height - b.height);
  const previous = ranges
    .filter((range) => range.top <= line)
    .sort((a, b) => a.top - b.top)
    .pop();
  const current = containing[0] ?? previous ?? first;

  return {
    id: current.targetId,
    label: current.label.toLowerCase(),
    progress: pageProgress,
  };
}

/** `useSyncExternalStore` needs a stable primitive snapshot, not a new object. */
export function serializeReading({ id, label, progress }: Reading): string {
  return `${id}|${label}|${progress}`;
}

export function parseReading(snapshot: string): Reading {
  const [id, label, rawProgress] = snapshot.split('|');
  return { id, label, progress: Number(rawProgress) };
}
