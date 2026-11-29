'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Timeline } from '@/components/ui/timeline';
import { Check, FiChevronLeft, FiChevronRight } from '@/shared/ui/Icon';
import { experienceData } from '@/entities/experience';
import { scrollToTarget } from '@/widgets/smooth-scrolling/lenisStore';

/*  Experience section — shadcn-style Timeline (components/ui) fed by
    experienceData, plus a sticky times rail on the right.  */

const pad = (n: number) => String(n).padStart(2, '0');

type GalleryImage = { src: string; alt: string };

/** One photo at a time, with crossfaded changes and a thumbnail filmstrip. */
function ExperienceGallery({ items }: { items: GalleryImage[] }) {
  const [active, setActive] = useState(0);
  const reducedMotion = useReducedMotion();
  const pointerStart = useRef<number | null>(null);

  if (items.length === 0) return null;

  const activeItem = items[active] ?? items[0];
  const fade = reducedMotion
    ? { duration: 0 }
    : { duration: 0.42, ease: [0.16, 1, 0.3, 1] as const };
  const go = (direction: number) =>
    setActive((prev) => (prev + direction + items.length) % items.length);

  return (
    <div className="min-w-0">
      <div
        role="group"
        aria-roledescription="gallery"
        aria-label="Experience photos"
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.key === 'ArrowLeft') {
            event.preventDefault();
            go(-1);
          } else if (event.key === 'ArrowRight') {
            event.preventDefault();
            go(1);
          }
        }}
        onDragStart={(event) => event.preventDefault()}
        onPointerDown={(event) => {
          if ((event.target as HTMLElement).closest('button')) return;
          pointerStart.current = event.clientX;
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerUp={(event) => {
          if (pointerStart.current === null) return;
          const delta = event.clientX - pointerStart.current;
          pointerStart.current = null;
          if (Math.abs(delta) > 40) go(delta < 0 ? 1 : -1);
        }}
        onPointerCancel={() => {
          pointerStart.current = null;
        }}
        className="group/image relative aspect-[1.6] touch-pan-y overflow-hidden rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--geist-focus)] max-[560px]:aspect-[1.25]"
      >
        <AnimatePresence initial={false}>
          <motion.div
            key={activeItem.src}
            initial={{ opacity: 0, scale: 1.02 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.985 }}
            transition={fade}
            className="absolute inset-0"
          >
            <Image
              src={activeItem.src}
              alt={activeItem.alt}
              fill
              draggable={false}
              sizes="(max-width: 680px) 90vw, (max-width: 1120px) 44vw, 28vw"
              loading="lazy"
              className="object-cover transition-transform duration-700 ease-out group-hover/image:scale-[1.035] motion-reduce:transition-none"
            />
          </motion.div>
        </AnimatePresence>

        {items.length > 1 && (
          <>
            <button
              type="button"
              aria-label="Previous photo"
              onClick={() => go(-1)}
              className="absolute top-1/2 left-2 z-10 flex size-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-[6px] border border-[var(--border)] bg-[color-mix(in_srgb,var(--bg)_78%,transparent)] text-[var(--text-secondary)] opacity-0 transition-[opacity,color,border-color] duration-200 hover:border-[var(--border-hover)] hover:text-[var(--text)] focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--geist-focus)] group-hover/image:opacity-100 max-[560px]:opacity-100"
            >
              <FiChevronLeft size={14} aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label="Next photo"
              onClick={() => go(1)}
              className="absolute top-1/2 right-2 z-10 flex size-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-[6px] border border-[var(--border)] bg-[color-mix(in_srgb,var(--bg)_78%,transparent)] text-[var(--text-secondary)] opacity-0 transition-[opacity,color,border-color] duration-200 hover:border-[var(--border-hover)] hover:text-[var(--text)] focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--geist-focus)] group-hover/image:opacity-100 max-[560px]:opacity-100"
            >
              <FiChevronRight size={14} aria-hidden="true" />
            </button>
            <span className="absolute right-2 bottom-2 z-10 rounded-[4px] border border-[var(--border)] bg-[color-mix(in_srgb,var(--bg)_78%,transparent)] px-1.5 py-0.5 font-mono text-[9px] tracking-[0.08em] text-[var(--text-dim)]">
              {pad(active + 1)} / {pad(items.length)}
            </span>
          </>
        )}
      </div>

      {items.length > 1 && (
        <div className="mt-2 flex gap-2 overflow-x-auto pb-1 max-[560px]:gap-1.5">
          {items.map((item, i) => (
            <button
              key={item.src}
              type="button"
              aria-label={`Show ${item.alt}`}
              aria-pressed={i === active}
              onClick={() => setActive(i)}
              className={`relative aspect-[1.2/1] w-[76px] shrink-0 cursor-pointer overflow-hidden rounded-md border transition-[border-color,opacity] duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--geist-focus)] ${
                i === active
                  ? 'border-[var(--accent-secondary)] opacity-100'
                  : 'border-[var(--border)] opacity-55 hover:border-[var(--border-hover)] hover:opacity-100'
              }`}
            >
              <Image src={item.src} alt="" fill sizes="76px" loading="lazy" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function Experience() {
  const [activeI, setActiveI] = useState(0);

  useEffect(() => {
    const rows = experienceData
      .map((_, i) => document.getElementById(`timeline-entry-${i}`))
      .filter((el): el is HTMLElement => el !== null);
    if (rows.length === 0) return;

    const io = new IntersectionObserver(
      (list) => {
        list.forEach((entry) => {
          if (entry.isIntersecting) {
            const idx = Number(entry.target.id.replace('timeline-entry-', ''));
            if (Number.isFinite(idx)) setActiveI(idx);
          }
        });
      },
      { rootMargin: '-42% 0px -52% 0px', threshold: 0 },
    );
    rows.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <section
      id="experience"
      className="relative isolate @container/experience flex flex-col pb-16 pt-12 max-[700px]:pb-12 max-[700px]:pt-8"
    >
      <div className="relative mx-auto grid w-full max-w-[1800px] grid-cols-1 gap-x-6 px-5 @[1120px]/experience:grid-cols-[minmax(0,1fr)_140px] @[1120px]/experience:pl-[5vw] @[1120px]/experience:pr-[2vw]">
        <div className="min-w-0">
          <Timeline
            data={experienceData.map((e) => ({
              title: e.period,
            content: (
              <article className="grid grid-cols-1 gap-5 rounded-lg bg-transparent p-3 sm:gap-6 sm:p-4 @[680px]/timeline-entry:grid-cols-[minmax(240px,0.8fr)_minmax(0,1.2fr)] @[680px]/timeline-entry:items-start @[680px]/timeline-entry:gap-8 @[680px]/timeline-entry:p-7">
                <div className="min-w-0">
                  <p className="mb-1 text-[15px] font-semibold text-[var(--text)] md:text-base">
                    {e.role}
                  </p>
                  <p className="mb-4 font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--text-dim)]">
                    {e.org}
                  </p>
                  <p className="mb-6 max-w-[62ch] text-[13px] font-normal leading-[1.75] text-[var(--text-secondary)] md:text-sm">
                    {e.desc}
                  </p>
                  {e.highlights && e.highlights.length > 0 && (
                    <ul className="m-0 mb-6 flex list-none flex-col gap-2 p-0">
                      {e.highlights.map((h) => (
                        <li
                          key={h}
                          className="flex items-start gap-2.5 text-[13px] leading-[1.6] text-[var(--text-secondary)] md:text-sm"
                        >
                          <Check
                            size={14}
                            aria-hidden="true"
                            className="mt-0.5 shrink-0 text-[var(--accent-secondary)]"
                          />
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                  {e.tech && e.tech.length > 0 && (
                    <div className="mb-6 flex flex-wrap gap-1.5">
                      {e.tech.map((t) => (
                        <span
                          key={t}
                          className="rounded-md border border-[var(--border)] bg-[var(--bg)] px-2 py-0.5 font-mono text-[11px] text-[var(--text-dim)]"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  )}
                  {e.link && (
                    <a
                      href={e.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-flex items-center gap-1.5 text-[13px] font-medium text-[var(--text)] underline decoration-[var(--border-hover)] underline-offset-4 transition-colors hover:decoration-[var(--text)] md:text-sm"
                    >
                      {e.linkText ?? 'view project'} →
                    </a>
                  )}
                </div>
                {e.gallery && e.gallery.length > 0 && <ExperienceGallery items={e.gallery} />}
              </article>
              ),
            }))}
          />
        </div>

        {/* ── Sticky times rail ── */}
        <aside className="hidden @[1120px]/experience:block">
          <nav
            aria-label="Experience periods"
            className="sticky top-40 flex flex-col"
          >
            <div className="flex flex-col">
              {experienceData.map((e, i) => {
                const active = activeI === i;
                return (
                  <button
                    key={i}
                    type="button"
                    onClick={() => scrollToTarget(`#timeline-entry-${i}`)}
                    className={`group flex w-full cursor-pointer items-baseline gap-3 border-l-2 py-2.5 pl-4 text-left transition-all duration-200 ${
                      active
                        ? 'border-[var(--accent-secondary)]'
                        : 'border-[var(--border)] opacity-50 hover:border-[var(--border-hover)] hover:opacity-100'
                    }`}
                  >
                    <span
                      className={`font-mono text-[0.55rem] tracking-[0.12em] transition-colors duration-200 max-[767px]:text-[0.68rem] ${
                        active ? 'text-[var(--accent-secondary)]' : 'text-[var(--text-ghost)]'
                      }`}
                    >
                      {pad(i + 1)}
                    </span>
                    <span
                      className={`font-display text-[0.95rem] font-semibold leading-tight transition-colors duration-200 ${
                        active ? 'text-[var(--accent-secondary)]' : 'text-[var(--text-dim)]'
                      }`}
                    >
                      {e.period}
                    </span>
                  </button>
                );
              })}
            </div>
          </nav>
        </aside>
      </div>
    </section>
  );
}
