'use client';

import Image from 'next/image';
import Link from 'next/link';
import { FiMapPin, FiMail } from '@/shared/ui/Icon';
import { profile } from '@/entities/profile';
import { useTheme } from '@/app/providers/ThemeProvider';
import { TransitionLink } from '@/features/transitions';
import { useInView } from '@/shared/hooks/useInView';
import { PracticeBento } from './PracticeBento';
import { HoverPreviewLink } from './HoverPreviewLink';
import { SkillsGrid } from './SkillsGrid';

const reveal = (inView: boolean) =>
  `transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
    inView ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
  }`;

const inlineLinkClass =
  'font-medium text-[var(--text)] underline decoration-[color-mix(in_srgb,var(--text)_30%,transparent)] underline-offset-[3px] transition-colors hover:decoration-[var(--accent-secondary)] focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-secondary)]';

export default function About() {
  const { theme } = useTheme();
  const isLight = theme === 'light';
  const [headRef, headIn] = useInView<HTMLDivElement>({ threshold: 0.12 });
  const [bodyRef, bodyIn] = useInView<HTMLElement>({ threshold: 0.03 });
  const [practiceRef, practiceIn] = useInView<HTMLDivElement>({ threshold: 0.03 });

  return (
    <section
      id="about"
      className="relative flex w-full flex-col items-center overflow-x-clip py-14 md:py-24"
    >
      <div className="relative z-[1] mx-auto flex w-full max-w-[1200px] flex-col gap-16 px-5 md:gap-20 md:px-8">
        <div
          ref={headRef}
          className={`grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(260px,0.56fr)] lg:gap-14 ${reveal(headIn)}`}
        >
          <div className="flex min-w-0 flex-col items-start">
            <h2 className="m-0 max-w-[12ch] font-display text-[clamp(2.8rem,6.4vw,5.5rem)] font-semibold leading-[0.94] tracking-[-0.065em] text-[var(--text)]">
              Building with{' '}
              <span className="relative inline-block">
                intent
                <svg
                  aria-hidden="true"
                  viewBox="0 0 220 18"
                  fill="none"
                  preserveAspectRatio="none"
                  className="pointer-events-none absolute -bottom-1.5 left-0 h-[12px] w-full text-[var(--text)] opacity-70"
                >
                  <path
                    d="M3 12 C 48 4, 138 3, 217 9 M 16 16 C 72 11, 152 10, 206 14"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </h2>
            <p className="mt-5 max-w-[42ch] font-display text-[clamp(1.15rem,1.9vw,1.45rem)] leading-[1.5] tracking-[var(--tracking-tight)] text-[var(--text-secondary)]">
              {profile.brandTagline}
            </p>
            <p className="mt-5 max-w-[56ch] text-[0.98rem] leading-[1.8] text-[var(--text-secondary)]">
              <b>Heellooo!</b> Welcome there, my name is Vyacheslav — a developer focused on
              learning everything new, building interesting and challenging products. I always open
              to new. My work ranges from{' '}
              <HoverPreviewLink
                href="/projects/gmod-roblox"
                preview="/media/projects/project-gmod/images/pgm_overview.webp"
                title="GMod & Roblox Ecosystems"
                caption="live operations"
                desc="Live game systems, moderation tools, and custom experiences built for active player communities."
              >
                live game systems
              </HoverPreviewLink>{' '}
              to products like{' '}
              <HoverPreviewLink
                href="/projects/nexagon"
                preview="/media/projects/nexagon/images/nexagon_main.webp"
                title="Nexagon Platform"
                caption="server monitoring"
                desc="Real-time game server monitoring platform built with Rust, React, and WebGPU."
              >
                Nexagon
              </HoverPreviewLink>
              . I also document{' '}
              <HoverPreviewLink
                href="/blog"
                preview="/images/blog/discord-orb-quests.webp"
                title="Engineering Notes"
                caption="notes on building"
                desc="Short essays on systems architecture, backend performance, design craft, and shipping software."
              >
                lessons from the process
              </HoverPreviewLink>{' '}
              as I go.
            </p>
            <div className="mt-6 w-full max-w-[56ch] rounded-[8px] border border-[var(--border)] bg-[var(--bg-elevated)]/60 px-4 py-3.5">
              <p className="m-0 text-[11.5px] font-medium text-[var(--text-dim)]">Currently</p>
              <p className="m-0 mt-1 text-[0.9rem] leading-[1.65] text-[var(--text-secondary)]">
                Most of my time goes into{' '}
                <Link href="/projects/nexagon" className={inlineLinkClass}>
                  Nexagon
                </Link>
                , a real-time server monitoring platform built with Rust, React and WebGPU — where
                performance, clarity, and reliability all have to meet.
              </p>
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2.5 text-[0.82rem] text-[var(--text-dim)]">
              <span className="inline-flex items-center gap-1.5">
                <FiMapPin size={14} aria-hidden="true" />
                {profile.location}
              </span>
            </div>
          </div>

          <div className="min-w-0 max-lg:max-w-[520px]">
            <div className="relative">
              {/* Hand-drawn corner crop marks + sparkle doodle around portrait */}
              <svg
                aria-hidden="true"
                viewBox="0 0 22 22"
                fill="none"
                className="pointer-events-none absolute -top-2.5 -left-2.5 z-10 h-5 w-5 text-[var(--text)] opacity-60"
              >
                <path
                  d="M3 18 C 2.8 11, 3 6, 3.6 3.5 C 7 3.1, 12 2.9, 18.5 3.3"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                />
              </svg>
              <svg
                aria-hidden="true"
                viewBox="0 0 38 38"
                fill="none"
                className="pointer-events-none absolute -top-5 -right-4 z-10 h-9 w-9 text-[var(--text)] opacity-55"
              >
                <path
                  d="M19 5 L21 15 L31 17 L21 19 L19 29 L17 19 L7 17 L17 15 Z"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                />
                <path
                  d="M30 7 L33 4 M31 28 L34 30"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  opacity="0.6"
                />
              </svg>
              <svg
                aria-hidden="true"
                viewBox="0 0 22 22"
                fill="none"
                className="pointer-events-none absolute -right-2.5 -bottom-2.5 z-10 h-5 w-5 text-[var(--text)] opacity-60"
              >
                <path
                  d="M19 4 C 19.2 11, 19 16, 18.4 18.5 C 15 18.9, 10 19.1, 3.5 18.7"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                />
              </svg>

              <figure className="group m-0 min-w-0 overflow-hidden rounded-[8px] border border-[var(--border)]">
                <div className="relative aspect-[4/4.5] overflow-hidden">
                  <Image
                    src="/images/about-ps1-v2.webp"
                    alt={profile.name}
                    fill
                    sizes="(max-width: 1024px) 90vw, 480px"
                    quality={88}
                    className="object-cover object-top contrast-[1.02] transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />
                </div>
              </figure>
            </div>

            {/* Handwritten annotation under portrait */}
            <div
              aria-hidden="true"
              className="pointer-events-none mt-2.5 flex items-center justify-end gap-1.5 pr-1 text-[14px] text-[var(--text-dim)] select-none"
              style={{
                fontFamily:
                  "'Bradley Hand', 'Segoe Print', 'Marker Felt', 'Chalkboard SE', cursive",
              }}
            >
              <span>odesa, ua</span>
              <svg viewBox="0 0 28 22" width="22" height="18" fill="none" className="-mt-2 text-[var(--text-dim)]">
                <path
                  d="M3 18 C 12 17, 19 12, 22 4 M 16 6 C 19 5, 21 4, 22.5 3.5 C 23 6, 23.5 8.5, 24.5 10.5"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </div>
        </div>

        <section aria-labelledby="about-me-heading" className={`mt-4 md:mt-8 ${reveal(headIn)}`}>
          <div className="grid items-stretch gap-8 lg:grid-cols-[minmax(220px,0.72fr)_minmax(0,1.28fr)] lg:gap-10">
            <div className="flex flex-col">
              <div className="relative flex flex-1 flex-col">
                {/* Hand-drawn tape strip at top-left & corner mark at bottom-right */}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 64 26"
                  fill="none"
                  className="pointer-events-none absolute -top-3 -left-3 z-10 h-6 w-14 -rotate-[12deg] text-[var(--text)] opacity-50"
                >
                  <path
                    d="M5 6 C 20 4, 44 4, 59 7 L57 20 C 42 22, 20 21, 3 19 Z"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    fill="var(--bg)"
                    fillOpacity="0.72"
                  />
                  <path
                    d="M14 9 L19 17 M28 8 L33 17 M43 9 L48 17"
                    stroke="currentColor"
                    strokeWidth="1.1"
                    strokeLinecap="round"
                    opacity="0.45"
                  />
                </svg>
                <svg
                  aria-hidden="true"
                  viewBox="0 0 22 22"
                  fill="none"
                  className="pointer-events-none absolute -right-2.5 -bottom-2.5 z-10 h-5 w-5 text-[var(--text)] opacity-60"
                >
                  <path
                    d="M19 4 C 19.2 11, 19 16, 18.4 18.5 C 15 18.9, 10 19.1, 3.5 18.7"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                  />
                </svg>

                <figure className="group relative m-0 min-h-[260px] flex-1 overflow-hidden rounded-[8px] border border-[var(--border)]">
                  <Image
                    src="/images/about-anime-v2.webp"
                    alt="Vyacheslav working at his desk"
                    fill
                    sizes="(max-width: 1024px) 100vw, 360px"
                    quality={88}
                    className="object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />
                </figure>
              </div>

              <div
                aria-hidden="true"
                className="pointer-events-none mt-2 flex items-center gap-1.5 pl-1 text-[13.5px] text-[var(--text-dim)] select-none"
                style={{
                  fontFamily:
                    "'Bradley Hand', 'Segoe Print', 'Marker Felt', 'Chalkboard SE', cursive",
                }}
              >
                <svg viewBox="0 0 26 20" width="20" height="16" fill="none" className="-mt-1.5 text-[var(--text-dim)]">
                  <path
                    d="M22 16 C 14 15, 8 11, 5 4 M 3 10 C 3.8 7.5, 4.4 5, 5 3.5 C 7 5, 9 6.5, 11 7.5"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <span>desk &amp; late-night builds</span>
              </div>
            </div>

            <div className="flex min-w-0 flex-col justify-center py-1">
              <p
                id="about-me-heading"
                className="m-0 text-[12px] font-medium text-[var(--text-dim)]"
              >
                About me
              </p>
              <h3 className="m-0 mt-2 font-display text-[clamp(1.6rem,2.6vw,2.2rem)] font-medium leading-[1.12] tracking-[var(--tracking-tight)] text-[var(--text)]">
                Curious builder with a product mindset
              </h3>
              <div className="mt-5 space-y-4 text-[0.98rem] leading-[1.82] text-[var(--text-secondary)]">
                <p className="m-0">
                  Based in <b>Odesa, Ukraine</b>, I’ve spent the last few years learning by building
                  — moving between frontend, backend, and infrastructure depending on what a product
                  needs. I’m most comfortable when I can take ownership across the whole flow, from
                  an early idea and interface sketch to implementation, deployment, and iteration.
                </p>
                <p className="m-0">
                  I’m drawn to problems where engineering and product thinking meet: making complex
                  systems understandable, keeping performance predictable, and shaping details so
                  the result feels intentional rather than accidental.
                </p>
                <p className="m-0 text-[0.94rem] text-[var(--text-dim)]">
                  Outside of shipping features, I spend a lot of time exploring game tech, tooling,
                  and new approaches that make building software faster and more enjoyable.
                </p>
              </div>
              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3 text-[0.82rem] text-[var(--text-dim)]">
                <a
                  href={`mailto:${profile.email}`}
                  className={`${inlineLinkClass} inline-flex items-center gap-1.5`}
                >
                  <FiMail size={14} aria-hidden="true" />
                  {profile.email}
                </a>
              </div>
            </div>
          </div>
        </section>

      </div>

      {/* Full-bleed wrapper so the peeking illustration + hand-drawn note sit flush against the left workspace edge */}
      <section
        ref={bodyRef}
        aria-labelledby="about-skills-heading"
        className={`relative z-[1] mt-10 w-full py-2 md:mt-16 md:py-4 ${reveal(bodyIn)}`}
      >
        <h3 id="about-skills-heading" className="sr-only">
          Stack
        </h3>
        <SkillsGrid />
      </section>

      {/* Full-bleed How I work: bento shifted left, character + bubble peeking lower on the right edge */}
      <section
        ref={practiceRef}
        aria-labelledby="about-practice-heading"
        className={`relative z-[1] mt-16 w-full md:mt-20 ${reveal(practiceIn)}`}
      >
        {/* Mobile/tablet heading */}
        <div className="mx-auto mb-5 max-w-[1200px] px-5 md:px-8 lg:hidden">
          <h3 className="m-0 font-display text-[1.6rem] font-semibold tracking-[var(--tracking-tight)] text-[var(--text)]">
            How I work
          </h3>
          <p className="m-0 mt-1 text-[0.9rem] leading-[1.6] text-[var(--text-secondary)]">
            A few parts of the process that shape what I build and how I ship it.
          </p>
        </div>

        {/* Desktop right-edge peeking character + bubble alongside the bento grid */}
        <div className="pointer-events-none hidden lg:rotate-[-15deg] lg:flex lg:flex-col lg:items-end lg:absolute lg:right-[-2.5%] lg:top-[18%] lg:z-10 lg:w-[clamp(220px,20vw,275px)]">
          <div
            className="relative mr-25 mb-2 max-w-[235px] rotate-[1deg] select-none"
            style={{
              fontFamily:
                "'Bradley Hand', 'Segoe Print', 'Marker Felt', 'Chalkboard SE', cursive",
            }}
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 260 124"
              fill="none"
              className="pointer-events-none absolute -inset-x-3 -inset-y-2 h-[calc(100%+24px)] w-[calc(100%+24px)] text-[var(--text)]"
              preserveAspectRatio="none"
            >
              <path
                d="M20 12 C 74 8, 186 9, 238 14 C 250 16, 253 28, 252 54 C 251 80, 248 94, 234 97 C 218 100, 206 100, 198 100 C 202 108, 208 115, 214 119 C 198 115, 186 107, 176 100 C 122 101, 56 100, 20 95 C 9 92, 7 76, 8 52 C 9 28, 12 14, 20 12 Z"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
            <div className="relative px-3.5 py-2">
              <h3
                id="about-practice-heading"
                className="m-0 text-[21px] font-bold leading-none tracking-[-0.01em] text-[var(--text)]"
              >
                How I work
              </h3>
              <p className="m-0 mt-1 text-[13.5px] leading-[1.32] text-[var(--text-secondary)]">
                A few parts of the process that shape what I build and how I ship it.
              </p>
            </div>
          </div>

          <div className="relative aspect-[710/880] w-full">
            <Image
              src="/images/how-i-work-peeking.png"
              alt="Illustration of Vyacheslav holding a coffee mug and gesturing toward his workflow"
              fill
              sizes="(max-width: 1280px) 220px, 275px"
              className={`object-contain object-right select-none ${
                isLight ? 'opacity-95' : 'invert opacity-90'
              }`}
            />
          </div>
        </div>

        {/* Bento grid shifted left with clean right clearance for the peeking character */}
        <div className="mx-auto w-full max-w-[1260px] px-5 md:px-8 lg:pl-8 lg:pr-[clamp(235px,21vw,295px)]">
          <PracticeBento />
        </div>
      </section>

      <div className="relative z-[1] mx-auto mt-14 flex w-full max-w-[1200px] flex-col gap-14 px-5 md:mt-16 md:gap-16 md:px-8">
        <div className={`flex flex-col gap-14 md:gap-16 ${reveal(practiceIn)}`}>

          <footer className="border-t border-[var(--border)] pt-8">
            <p className="m-0 max-w-[62ch] text-[0.95rem] leading-[1.8] text-[var(--text-secondary)]">
              I care about building things that are useful, clear, and pleasant to maintain. If
              you&apos;d like to talk about a project or collaboration, feel free to{' '}
              <a href={`mailto:${profile.email}`} className={inlineLinkClass}>
                get in touch
              </a>{' '}
              or take a look at my{' '}
              <TransitionLink href="/resume" className={inlineLinkClass}>
                résumé
              </TransitionLink>
              .
            </p>
          </footer>
        </div>
      </div>
    </section>
  );
}
