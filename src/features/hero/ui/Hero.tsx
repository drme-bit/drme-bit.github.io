'use client';

import { useEffect, useRef, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { ArrowRight } from 'lucide-react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';

import { profile } from '@/entities/profile';
import { useWorkspace } from '@/app/providers/WorkspaceProvider';
import { BurnIcon } from '@/widgets/assistant/BurnIcon';
import { scrollToTarget } from '@/widgets/smooth-scrolling/lenisStore';
import { HeroStage } from './HeroStage';

const subscribeNoop = () => () => {};
const getPortalTarget = () =>
  document.querySelector<HTMLElement>('[data-workspace-root]') ?? document.body;
const getServerPortalTarget = () => null;

export default function Hero() {
  const { openPanel } = useWorkspace();
  const portalTarget = useSyncExternalStore(
    subscribeNoop,
    getPortalTarget,
    getServerPortalTarget,
  );
  const show = portalTarget !== null;

  const sectionRef = useRef<HTMLElement | null>(null);
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const scrollHintRef = useRef<HTMLDivElement | null>(null);

  useGSAP(
    () => {
      if (!show) return;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      gsap.timeline({ defaults: { ease: 'power3.out' } }).fromTo(
        '[data-intro]',
        { y: 12, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.5, stagger: 0.06 },
      );
    },
    { scope: sectionRef, dependencies: [show] },
  );

  // Fade the hero scene out as About approaches the top of the viewport.
  useEffect(() => {
    if (!show) return;

    const updateVisibility = () => {
      const overlay = overlayRef.current;
      const about = document.getElementById('about');
      if (!overlay || !about) return;

      const aboutTop = about.getBoundingClientRect().top;
      const fadeStart = window.innerHeight * 0.55;
      const fadeEnd = window.innerHeight * 0.08;
      const progress = Math.min(
        1,
        Math.max(0, (fadeStart - aboutTop) / (fadeStart - fadeEnd)),
      );

      const hidden = aboutTop <= 0 || progress >= 0.99;
      overlay.style.setProperty('--exit', String(progress));
      overlay.dataset.heroHidden = hidden ? 'true' : 'false';
      overlay.style.visibility = hidden ? 'hidden' : 'visible';
      overlay.style.pointerEvents = progress > 0.25 ? 'none' : '';

      const backdrop = overlay.querySelector<HTMLElement>('[data-hero-backdrop]');
      if (backdrop) {
        backdrop.style.opacity = String(1 - progress);
      }

      if (scrollHintRef.current) {
        const hintFade = Math.min(1, Math.max(0, window.scrollY / (window.innerHeight * 0.14)));
        scrollHintRef.current.style.opacity = String(1 - hintFade);
      }
    };

    updateVisibility();
    window.addEventListener('scroll', updateVisibility, { passive: true });
    window.addEventListener('resize', updateVisibility);

    return () => {
      window.removeEventListener('scroll', updateVisibility);
      window.removeEventListener('resize', updateVisibility);
    };
  }, [show]);

  const hero = (
    <section
      ref={sectionRef}
      data-workspace-hero=""
      aria-label="Introduction"
      className="pointer-events-none z-0"
    >
      <div
        ref={overlayRef}
        data-hero-overlay=""
        className="absolute inset-0 will-change-transform"
      >
        <HeroStage
          front={
            <div className="flex w-full flex-col items-start px-[clamp(20px,5cqi,64px)] @[760px]:max-w-[62%]">
              <h1
                data-intro
                className="m-0 flex flex-col items-start leading-[0.88] tracking-[-0.06em] select-none"
                style={{ textShadow: '0 0 28px var(--bg)' }}
              >
                <span className="font-display text-[clamp(2.6rem,11cqi,8.5rem)] font-semibold text-[var(--text)]">
                  {profile.firstName}
                </span>
                <span className="font-display text-[clamp(2.6rem,11cqi,8.5rem)] font-semibold text-[var(--text-secondary)]">
                  {profile.lastName}
                </span>
              </h1>

              <p
                data-intro
                className="mt-5 mb-0 max-w-[44ch] text-[clamp(0.95rem,1.5cqi,1.15rem)] leading-[1.55] text-[var(--text-secondary)]"
              >
                Full-stack developer in {profile.city}. Building live game systems, backends, and
                WebGPU tools.
              </p>

              <div
                data-intro
                className="pointer-events-auto mt-6 flex flex-wrap items-center gap-3"
              >
                <button
                  type="button"
                  onClick={() => openPanel('assistant')}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-[6px] bg-[var(--text)] px-4 py-2 text-[13px] font-medium text-[var(--bg)] transition-opacity hover:opacity-88 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--geist-focus)] active:scale-[0.98]"
                >
                  <BurnIcon size={14} />
                  <span>Ask about my work</span>
                  <kbd className="ml-0.5 rounded-[4px] bg-[color-mix(in_srgb,var(--bg)_16%,transparent)] px-1.5 py-0.5 font-mono text-[10px] leading-none opacity-80 max-md:hidden">
                    ⌘⇧2
                  </kbd>
                </button>

                <button
                  type="button"
                  onClick={() => scrollToTarget('#projects')}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-[6px] border border-[var(--border)] bg-[var(--bg)]/80 px-3.5 py-2 text-[13px] font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--border-hover)] hover:text-[var(--text)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--geist-focus)]"
                >
                  <span>Projects</span>
                  <ArrowRight size={14} />
                </button>
              </div>
            </div>
          }
        />

        <div className="pointer-events-none absolute right-[clamp(20px,5cqi,64px)] bottom-[clamp(16px,3svh,28px)] z-10 hidden sm:block">
          <div
            ref={scrollHintRef}
            aria-hidden="true"
            className="rounded-[4px] bg-[var(--bg)]/75 px-1.5 py-0.5 font-mono text-[11px] tracking-[0.16em] text-[var(--text-dim)]"
          >
            scroll ↓
          </div>
        </div>
      </div>
    </section>
  );

  return (
    <>
      <div aria-hidden="true" className="pointer-events-none h-svh w-full" />
      {portalTarget ? createPortal(hero, portalTarget) : null}
    </>
  );
}
