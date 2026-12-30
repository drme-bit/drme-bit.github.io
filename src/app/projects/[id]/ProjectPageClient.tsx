'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
  ExternalLink,
  Link2,
  Maximize2,
  Play,
  X,
} from 'lucide-react';
import { FiGithub } from '@/shared/ui/Icon';
import { projects } from '@/features/projects/lib/registry';
import { STATUS_META } from '@/features/projects/lib/constants';
import type { Project } from '@/features/projects/lib/project-repository';
import { useNav, type NavLeaf } from '@/app/providers/NavProvider';
import { useActivity } from '@/app/providers/ActivityProvider';
import { profile } from '@/entities/profile';
import { BurnIcon } from '@/widgets/assistant/BurnIcon';
import { scrollToTarget } from '@/widgets/smooth-scrolling/lenisStore';

const STATUS_DOT: Record<string, string> = {
  ACTIVE: 'bg-[var(--accent-success)]',
  PAUSED: 'bg-[var(--accent-warm)]',
  DEPRECATED: 'bg-[var(--text-dim)]',
};

interface ParsedOverviewBlock {
  type: 'p' | 'ul';
  text?: string;
  items?: string[];
}

function parseOverviewBlocks(raw: string | undefined | null): ParsedOverviewBlock[] {
  if (!raw) return [];
  const blocks: ParsedOverviewBlock[] = [];
  const chunks = String(raw)
    .replace(/\r\n/g, '\n')
    .split(/\n\s*\n+/)
    .map((c) => c.trim())
    .filter(Boolean);

  for (const chunk of chunks) {
    const lines = chunk.split('\n').map((l) => l.trim()).filter(Boolean);
    const bulletLines = lines.filter((l) => /^[•\-*]\s+/.test(l));
    if (bulletLines.length > 0 && bulletLines.length === lines.length) {
      blocks.push({
        type: 'ul',
        items: bulletLines.map((l) => l.replace(/^[•\-*]\s+/, '')),
      });
    } else if (bulletLines.length > 0) {
      const intro: string[] = [];
      const bullets: string[] = [];
      for (const line of lines) {
        if (/^[•\-*]\s+/.test(line)) bullets.push(line.replace(/^[•\-*]\s+/, ''));
        else intro.push(line);
      }
      if (intro.length > 0) blocks.push({ type: 'p', text: intro.join(' ') });
      if (bullets.length > 0) blocks.push({ type: 'ul', items: bullets });
    } else {
      blocks.push({ type: 'p', text: lines.join(' ') });
    }
  }
  return blocks;
}

function OpenAiGlyph() {
  return (
    <svg viewBox="0 0 24 24" width="13.5" height="13.5" fill="currentColor" aria-hidden="true">
      <path d="M22.282 9.821a5.985 5.985 0 0 0-.516-4.91 6.046 6.046 0 0 0-6.51-2.9A6.065 6.065 0 0 0 4.981 4.18a5.985 5.985 0 0 0-3.998 2.9 6.046 6.046 0 0 0 .743 7.097 5.98 5.98 0 0 0 .51 4.911 6.051 6.051 0 0 0 6.515 2.9A5.985 5.985 0 0 0 13.26 24a6.056 6.056 0 0 0 5.772-4.206 5.99 5.99 0 0 0 3.997-2.9 6.056 6.056 0 0 0-.747-7.073ZM13.26 22.43a4.476 4.476 0 0 1-2.876-1.04l.141-.081 4.779-2.758a.795.795 0 0 0 .392-.681v-6.737l2.02 1.168a.071.071 0 0 1 .038.052v5.583a4.504 4.504 0 0 1-4.494 4.494ZM3.6 18.304a4.47 4.47 0 0 1-.535-3.014l.142.085 4.783 2.759a.771.771 0 0 0 .78 0l5.843-3.369v2.332a.08.08 0 0 1-.033.062L9.74 19.95a4.5 4.5 0 0 1-6.14-1.646ZM2.34 7.896a4.485 4.485 0 0 1 2.366-1.973V11.6a.766.766 0 0 0 .388.676l5.815 3.355-2.02 1.168a.076.076 0 0 1-.071 0l-4.83-2.786A4.504 4.504 0 0 1 2.34 7.872Zm16.597 3.855-5.833-3.387L15.119 7.2a.076.076 0 0 1 .071 0l4.83 2.791a4.494 4.494 0 0 1-.676 8.105v-5.678a.79.79 0 0 0-.407-.667Zm2.01-3.023-.141-.085-4.774-2.782a.776.776 0 0 0-.785 0L9.409 9.23V6.897a.066.066 0 0 1 .028-.061l4.83-2.787a4.5 4.5 0 0 1 6.68 4.66Zm-12.64 4.135-2.02-1.164a.08.08 0 0 1-.038-.057V6.075a4.5 4.5 0 0 1 7.375-3.453l-.142.08L8.704 5.46a.795.795 0 0 0-.393.681Zm1.097-2.365 2.602-1.5 2.607 1.5v2.999l-2.597 1.5-2.607-1.5Z" />
    </svg>
  );
}

function ClaudeGlyph() {
  return (
    <svg viewBox="0 0 24 24" width="13.5" height="13.5" fill="none" aria-hidden="true">
      <path
        d="M12 2.2v19.6M3.5 7.1l17 9.8M3.5 16.9l17-9.8M7.1 3.5l9.8 17M16.9 3.5l-9.8 17"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </svg>
  );
}

type MediaItem = { type: 'image'; src: string } | { type: 'video'; src: string };

function ProjectShowcase({
  title,
  images,
  video,
}: {
  title: string;
  images: string[];
  video?: string | null;
}) {
  const mediaItems = useMemo<MediaItem[]>(() => {
    const items: MediaItem[] = images.map((src) => ({ type: 'image', src }));
    if (video) items.push({ type: 'video', src: video });
    return items;
  }, [images, video]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxSrc, setLightboxSrc] = useState<string | null>(null);

  const safeIndex = activeIndex < mediaItems.length ? activeIndex : 0;
  const activeItem = mediaItems[safeIndex];

  const stepPrev = useCallback(() => {
    setActiveIndex((idx) => (idx <= 0 ? mediaItems.length - 1 : idx - 1));
  }, [mediaItems.length]);

  const stepNext = useCallback(() => {
    setActiveIndex((idx) => (idx >= mediaItems.length - 1 ? 0 : idx + 1));
  }, [mediaItems.length]);

  useEffect(() => {
    if (!lightboxSrc) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setLightboxSrc(null);
      if (event.key === 'ArrowLeft') stepPrev();
      if (event.key === 'ArrowRight') stepNext();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxSrc, stepPrev, stepNext]);

  if (mediaItems.length === 0 || !activeItem) return null;

  return (
    <div className="flex flex-col gap-2.5">
      <div className="group relative aspect-[16/9] w-full overflow-hidden rounded-[8px] border border-[var(--border)] bg-[var(--bg-elevated)]">
        {activeItem.type === 'video' ? (
          <video
            key={activeItem.src}
            src={activeItem.src}
            controls
            autoPlay
            loop
            muted
            playsInline
            className="h-full w-full object-cover"
          />
        ) : (
          <>
            <Image
              key={activeItem.src}
              src={activeItem.src}
              alt={`${title} — view ${safeIndex + 1}`}
              fill
              priority={safeIndex === 0}
              sizes="(max-width: 1024px) 100vw, 760px"
              className="cursor-zoom-in object-cover"
              onClick={() => setLightboxSrc(activeItem.src)}
            />
            <button
              type="button"
              onClick={() => setLightboxSrc(activeItem.src)}
              aria-label="Expand image"
              className="absolute top-3 right-3 flex size-8 cursor-pointer items-center justify-center rounded-[6px] border border-white/15 bg-black/55 text-white/85 opacity-0 backdrop-blur-xs transition-opacity duration-150 group-hover:opacity-100 hover:bg-black/75 hover:text-white focus-visible:opacity-100"
            >
              <Maximize2 size={13} aria-hidden="true" />
            </button>
          </>
        )}

        {mediaItems.length > 1 && activeItem.type === 'image' && (
          <>
            <button
              type="button"
              onClick={stepPrev}
              aria-label="Previous preview"
              className="absolute top-1/2 left-3 flex size-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-[6px] border border-white/15 bg-black/55 text-white opacity-0 backdrop-blur-xs transition-opacity duration-150 group-hover:opacity-100 hover:bg-black/75 focus-visible:opacity-100 max-sm:opacity-100"
            >
              <ArrowLeft size={14} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={stepNext}
              aria-label="Next preview"
              className="absolute top-1/2 right-3 flex size-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-[6px] border border-white/15 bg-black/55 text-white opacity-0 backdrop-blur-xs transition-opacity duration-150 group-hover:opacity-100 hover:bg-black/75 focus-visible:opacity-100 max-sm:opacity-100"
            >
              <ArrowRight size={14} aria-hidden="true" />
            </button>
          </>
        )}
      </div>

      {mediaItems.length > 1 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {mediaItems.map((item, idx) => {
            const selected = idx === safeIndex;
            return (
              <button
                key={`${item.type}-${item.src}`}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={item.type === 'video' ? 'Demo video' : `Screenshot ${idx + 1}`}
                aria-pressed={selected}
                className={`relative h-12 w-20 shrink-0 cursor-pointer overflow-hidden rounded-[6px] border bg-[var(--bg-elevated)] transition-all ${
                  selected
                    ? 'border-[var(--text)] opacity-100'
                    : 'border-[var(--border)] opacity-55 hover:border-[var(--border-hover)] hover:opacity-90'
                }`}
              >
                {item.type === 'video' ? (
                  <span className="flex h-full w-full items-center justify-center gap-1 font-mono text-[10px] font-medium text-[var(--text)]">
                    <Play size={11} className="fill-current" aria-hidden="true" />
                    Demo
                  </span>
                ) : (
                  <Image
                    src={item.src}
                    alt=""
                    fill
                    sizes="80px"
                    className="object-cover"
                  />
                )}
              </button>
            );
          })}
        </div>
      )}

      {lightboxSrc && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${title} preview`}
          onClick={() => setLightboxSrc(null)}
          className="fixed inset-0 z-[1100] flex cursor-zoom-out items-center justify-center bg-black/88 p-4 backdrop-blur-xs md:p-10"
        >
          <button
            type="button"
            onClick={() => setLightboxSrc(null)}
            aria-label="Close preview"
            className="absolute top-4 right-4 flex size-9 cursor-pointer items-center justify-center rounded-[6px] border border-white/15 bg-black/60 text-white hover:bg-black/80"
          >
            <X size={16} />
          </button>
          <Image
            src={lightboxSrc}
            alt={title}
            width={1600}
            height={1000}
            sizes="94vw"
            className="max-h-[88vh] w-auto max-w-full rounded-[8px] border border-white/10 object-contain"
          />
        </div>
      )}
    </div>
  );
}

function formatProjectAsMarkdown(project: Project, statusLabel: string): string {
  const lines: string[] = [
    `# ${project.title}`,
    '',
    `Status: ${statusLabel}`,
    ...(project.techNames.length > 0 ? [`Stack: ${project.techNames.join(', ')}`] : []),
    ...(project.url && project.url !== '#' ? [`Live: ${project.url}`] : []),
    ...(project.repo ? [`Repository: ${project.repo}`] : []),
    '',
    `> ${project.desc}`,
  ];

  if (project.fullDesc) {
    lines.push('', '## Overview', '', project.fullDesc);
  }
  if (project.features.length > 0) {
    lines.push('', '## Key Features', '', ...project.features.map((f) => `- ${f}`));
  }
  if (project.architecture) {
    lines.push('', '## System Architecture', '', project.architecture);
  }
  if (project.challenges) {
    lines.push('', '## Engineering Challenges', '', project.challenges);
  }
  if (project.stages.length > 0) {
    lines.push(
      '',
      '## Development Phases',
      '',
      ...project.stages.map(
        (s) => `### ${s.title}${s.duration ? ` (${s.duration})` : ''}\n${s.desc}`,
      ),
    );
  }
  if (project.plans) {
    lines.push('', '## Roadmap & Next Steps', '', project.plans);
  }

  return lines.join('\n');
}

interface TocSection {
  id: string;
  label: string;
}

export default function ProjectPageClient({ params: _params }: { params: Promise<{ id: string }> }) {
  const { id } = useParams() as { id: string };
  const router = useRouter();
  const project = projects.get(id);
  const { setPageConfig, setActiveSection } = useNav();
  const { incrementProjectsViewed } = useActivity();

  const [copiedMd, setCopiedMd] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const mdTimerRef = useRef<number | null>(null);
  const urlTimerRef = useRef<number | null>(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    incrementProjectsViewed();
  }, [id, incrementProjectsViewed]);

  useEffect(() => {
    if (!project) router.replace('/projects');
  }, [project, router]);

  const statusMeta = project ? STATUS_META[project.status] ?? STATUS_META.ACTIVE : STATUS_META.ACTIVE;
  const allProjects = projects.all;
  const currentIndex = project ? allProjects.findIndex((p) => p.id === id) : -1;
  const prevProject = currentIndex > 0 ? allProjects[currentIndex - 1] : null;
  const nextProject =
    project && currentIndex >= 0 && currentIndex < allProjects.length - 1
      ? allProjects[currentIndex + 1]
      : null;

  const mediaImages = useMemo(() => {
    if (!project) return [];
    if (project.images.length > 0) return project.images;
    return project.image ? [project.image] : [];
  }, [project]);

  const overviewBlocks = useMemo(
    () => parseOverviewBlocks(project?.fullDesc || project?.desc),
    [project?.fullDesc, project?.desc],
  );

  const tocSections = useMemo<TocSection[]>(() => {
    if (!project) return [];
    const list: TocSection[] = [];
    if (mediaImages.length > 0 || project.video) {
      list.push({ id: 'section-showcase', label: 'Showcase' });
    }
    if (overviewBlocks.length > 0) {
      list.push({ id: 'section-overview', label: 'Overview' });
    }
    if (project.features.length > 0) {
      list.push({ id: 'section-features', label: 'Key features' });
    }
    if (project.architecture || project.challenges) {
      list.push({ id: 'section-architecture', label: 'Architecture & trade-offs' });
    }
    if (project.stages.length > 0) {
      list.push({ id: 'section-stages', label: 'Development timeline' });
    }
    if (project.plans) {
      list.push({ id: 'section-plans', label: 'Roadmap' });
    }
    return list;
  }, [project, mediaImages.length, overviewBlocks.length]);

  const [activeId, setActiveId] = useState<string>(() => tocSections[0]?.id ?? '');

  useEffect(() => {
    if (!project || tocSections.length === 0) return;

    const contextItems: NavLeaf[] = tocSections.map((s) => ({
      id: s.id,
      label: s.label,
      type: 'section',
      targetId: s.id,
    }));

    setPageConfig({
      contextItems,
      onSectionClick: (sectionId) => scrollToTarget(`#${sectionId}`),
      pagination: {
        prev: prevProject
          ? {
              label: prevProject.title,
              href: `/projects/${prevProject.id}`,
              onClick: () => router.push(`/projects/${prevProject.id}`),
            }
          : undefined,
        next: nextProject
          ? {
              label: nextProject.title,
              href: `/projects/${nextProject.id}`,
              onClick: () => router.push(`/projects/${nextProject.id}`),
            }
          : undefined,
      },
    });

    const updateCurrentSection = () => {
      let current = tocSections[0].id;
      for (const sec of tocSections) {
        const el = document.getElementById(sec.id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= 148) {
          current = sec.id;
        } else {
          break;
        }
      }
      setActiveId((prev) => (prev === current ? prev : current));
      setActiveSection(current);
    };

    const raf = window.requestAnimationFrame(updateCurrentSection);
    window.addEventListener('scroll', updateCurrentSection, { passive: true, capture: true });
    window.addEventListener('resize', updateCurrentSection, { passive: true });

    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('scroll', updateCurrentSection, true);
      window.removeEventListener('resize', updateCurrentSection);
      setPageConfig(null);
    };
  }, [project, tocSections, prevProject, nextProject, router, setPageConfig, setActiveSection]);

  useEffect(
    () => () => {
      if (mdTimerRef.current !== null) window.clearTimeout(mdTimerRef.current);
      if (urlTimerRef.current !== null) window.clearTimeout(urlTimerRef.current);
    },
    [],
  );

  const canonicalUrl = project ? `https://drme.me/projects/${project.id}` : 'https://drme.me/projects';

  const handleJump = useCallback((sectionId: string) => {
    setActiveId(sectionId);
    window.history.replaceState(null, '', `#${sectionId}`);
    scrollToTarget(`#${sectionId}`);
  }, []);

  const handleAskPortfolioAi = useCallback(() => {
    if (!project) return;
    window.dispatchEvent(
      new CustomEvent('drme:ask-assistant', {
        detail: {
          prompt: `Walk me through the architecture, tech stack, and main engineering challenges of "${project.title}".`,
        },
      }),
    );
  }, [project]);

  const externalAiPrompt = useMemo(
    () =>
      project
        ? `Analyze the engineering case study "${project.title}" by ${profile.name} (${canonicalUrl}). Stack: ${project.techNames.join(', ')}. Summarize the system design and trade-offs.`
        : '',
    [project, canonicalUrl],
  );

  const handleCopyMarkdown = useCallback(async () => {
    if (!project) return;
    try {
      await navigator.clipboard.writeText(formatProjectAsMarkdown(project, statusMeta.label));
      setCopiedMd(true);
      if (mdTimerRef.current !== null) window.clearTimeout(mdTimerRef.current);
      mdTimerRef.current = window.setTimeout(() => setCopiedMd(false), 2000);
    } catch {
      /* Clipboard access may be blocked in restricted contexts */
    }
  }, [project, statusMeta.label]);

  const handleCopyLink = useCallback(async () => {
    const url = typeof window !== 'undefined' ? window.location.href : canonicalUrl;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedUrl(true);
      if (urlTimerRef.current !== null) window.clearTimeout(urlTimerRef.current);
      urlTimerRef.current = window.setTimeout(() => setCopiedUrl(false), 1800);
    } catch {
      /* Clipboard access may be blocked in restricted contexts */
    }
  }, [canonicalUrl]);

  if (!project) return null;

  const hasLiveUrl = Boolean(project.url && project.url !== '#');
  const hasRepoUrl = Boolean(project.repo);

  return (
    <article className="mx-auto w-full max-w-[1080px] px-5 pt-10 pb-20 md:px-8 md:pt-14 md:pb-28">
      {/* Supabase-inspired top header */}
      <header className="flex flex-col items-start">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-1.5 text-[13px] text-[var(--text-secondary)]"
        >
          <Link
            href="/projects"
            className="text-[var(--text-secondary)] no-underline transition-colors hover:text-[var(--text)]"
          >
            Projects
          </Link>
          <span aria-hidden="true" className="text-[var(--text-dim)]">
            /
          </span>
          <Link
            href={`/projects?status=${project.status.toLowerCase()}`}
            className="text-[var(--text-secondary)] no-underline transition-colors hover:text-[var(--text)]"
          >
            {statusMeta.label}
          </Link>
        </nav>

        <h1 className="m-0 mt-3 max-w-[26ch] font-display text-[clamp(1.85rem,3.6vw,2.75rem)] font-medium leading-[1.14] tracking-[-0.032em] text-[var(--text)]">
          {project.title}
        </h1>

        <p className="m-0 mt-3.5 max-w-[66ch] text-[15.5px] leading-[1.68] text-[var(--text-secondary)]">
          {project.desc}
        </p>

        {/* Meta & primary action row */}
        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
          <Link href="/#about" className="group inline-flex items-center gap-2.5 no-underline">
            <span className="relative size-8 shrink-0 overflow-hidden rounded-full border border-[var(--border)] bg-[var(--bg-elevated)]">
              <Image
                src="/images/about-ps1-v2.webp"
                alt={profile.name}
                fill
                sizes="32px"
                className="object-cover"
              />
            </span>
            <span className="flex flex-col leading-tight">
              <span className="text-[13px] font-medium text-[var(--text)] transition-colors group-hover:text-[var(--accent-secondary)]">
                {profile.name}
              </span>
              <span className="mt-0.5 text-[11.5px] text-[var(--text-dim)]">
                Creator & Engineer
              </span>
            </span>
          </Link>

          <span aria-hidden="true" className="hidden h-5 w-px bg-[var(--border)] sm:block" />

          <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--bg-elevated)]/60 px-2.5 py-1 font-mono text-[11px] text-[var(--text-secondary)]">
            <span
              aria-hidden="true"
              className={`size-1.5 rounded-full ${STATUS_DOT[project.status] ?? STATUS_DOT.ACTIVE}`}
            />
            {statusMeta.label}
          </span>

          {(hasLiveUrl || hasRepoUrl) && (
            <div className="flex flex-wrap items-center gap-2">
              {hasLiveUrl && (
                <a
                  href={project.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-8 items-center gap-1.5 rounded-[6px] bg-[var(--text)] px-3 text-[12.5px] font-medium text-[var(--bg)] no-underline transition-opacity hover:opacity-90"
                >
                  <span>Live project</span>
                  <ArrowUpRight size={13.5} aria-hidden="true" />
                </a>
              )}
              {hasRepoUrl && (
                <a
                  href={project.repo}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-8 items-center gap-1.5 rounded-[6px] border border-[var(--border)] bg-[var(--bg-elevated)]/60 px-3 text-[12.5px] font-medium text-[var(--text-secondary)] no-underline transition-colors hover:border-[var(--border-hover)] hover:text-[var(--text)]"
                >
                  <FiGithub size={13} aria-hidden="true" />
                  <span>Source</span>
                </a>
              )}
            </div>
          )}
        </div>
      </header>

      {/* Main 2-column grid: Case Study left, Sticky TOC & AI tools right */}
      <div className="mt-8 grid grid-cols-1 items-start gap-12 lg:mt-10 lg:grid-cols-[minmax(0,1fr)_224px] xl:gap-16">
        {/* Left column */}
        <div className="flex min-w-0 flex-col gap-10">
          {(mediaImages.length > 0 || project.video) && (
            <section id="section-showcase" className="scroll-mt-20">
              <ProjectShowcase
                title={project.title}
                images={mediaImages}
                video={project.video}
              />
            </section>
          )}

          {overviewBlocks.length > 0 && (
            <section id="section-overview" className="flex scroll-mt-20 flex-col gap-4">
              <h2 className="m-0 font-display text-[1.38rem] font-medium leading-[1.28] tracking-[-0.024em] text-[var(--text)]">
                Overview
              </h2>
              <div className="flex flex-col gap-4 text-[15.5px] leading-[1.78] text-[var(--text-secondary)]">
                {overviewBlocks.map((block, idx) =>
                  block.type === 'ul' && block.items ? (
                    <ul
                      key={idx}
                      className="m-0 flex list-disc flex-col gap-2 pl-5 marker:text-[var(--text-dim)]"
                    >
                      {block.items.map((item, bIdx) => {
                        const dashIdx = item.indexOf(' — ');
                        if (dashIdx > 0) {
                          return (
                            <li key={bIdx}>
                              <strong className="font-medium text-[var(--text)]">
                                {item.slice(0, dashIdx)}
                              </strong>
                              {item.slice(dashIdx)}
                            </li>
                          );
                        }
                        return <li key={bIdx}>{item}</li>;
                      })}
                    </ul>
                  ) : (
                    <p key={idx} className="m-0">
                      {block.text}
                    </p>
                  ),
                )}
              </div>
            </section>
          )}

          {project.features.length > 0 && (
            <section id="section-features" className="flex scroll-mt-20 flex-col gap-4">
              <h2 className="m-0 font-display text-[1.38rem] font-medium leading-[1.28] tracking-[-0.024em] text-[var(--text)]">
                Key features
              </h2>
              <ul className="m-0 grid list-none grid-cols-1 gap-x-8 gap-y-2.5 p-0 sm:grid-cols-2">
                {project.features.map((feature) => (
                  <li
                    key={feature}
                    className="flex items-start gap-2.5 text-[14.5px] leading-[1.6] text-[var(--text-secondary)]"
                  >
                    <Check
                      size={14}
                      aria-hidden="true"
                      className="mt-1 shrink-0 text-[var(--accent-secondary)]"
                    />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {(project.architecture || project.challenges) && (
            <section id="section-architecture" className="flex scroll-mt-20 flex-col gap-4">
              <h2 className="m-0 font-display text-[1.38rem] font-medium leading-[1.28] tracking-[-0.024em] text-[var(--text)]">
                Architecture & trade-offs
              </h2>
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                {project.architecture && (
                  <div className="flex flex-col gap-2 rounded-[8px] border border-[var(--border)] bg-[var(--bg-elevated)]/55 p-4 sm:p-5">
                    <span className="font-mono text-[10.5px] font-medium tracking-[0.06em] uppercase text-[var(--text-dim)]">
                      System design
                    </span>
                    <p className="m-0 text-[14px] leading-[1.7] text-[var(--text-secondary)]">
                      {project.architecture}
                    </p>
                  </div>
                )}
                {project.challenges && (
                  <div className="flex flex-col gap-2 rounded-[8px] border border-[var(--border)] bg-[var(--bg-elevated)]/55 p-4 sm:p-5">
                    <span className="font-mono text-[10.5px] font-medium tracking-[0.06em] uppercase text-[var(--text-dim)]">
                      Engineering challenges
                    </span>
                    <p className="m-0 text-[14px] leading-[1.7] text-[var(--text-secondary)]">
                      {project.challenges}
                    </p>
                  </div>
                )}
              </div>
            </section>
          )}

          {project.stages.length > 0 && (
            <section id="section-stages" className="flex scroll-mt-20 flex-col gap-5">
              <h2 className="m-0 font-display text-[1.38rem] font-medium leading-[1.28] tracking-[-0.024em] text-[var(--text)]">
                Development timeline
              </h2>
              <div className="flex flex-col">
                {project.stages.map((stage, idx) => {
                  const isLast = idx === project.stages.length - 1;
                  return (
                    <div key={stage.title || idx} className="relative flex gap-4 pb-7 last:pb-0">
                      {!isLast && (
                        <span
                          aria-hidden="true"
                          className="absolute top-5 bottom-0 left-[5px] w-px bg-[var(--border)]"
                        />
                      )}
                      <span
                        aria-hidden="true"
                        className="mt-1.5 size-[11px] shrink-0 rounded-full border border-[var(--border-hover)] bg-[var(--bg-elevated)]"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                          <h3 className="m-0 font-display text-[15px] font-medium text-[var(--text)]">
                            {stage.title}
                          </h3>
                          {stage.duration && (
                            <span className="font-mono text-[11px] text-[var(--text-dim)]">
                              {stage.duration}
                            </span>
                          )}
                        </div>
                        <p className="m-0 mt-1.5 text-[14px] leading-[1.7] text-[var(--text-secondary)]">
                          {stage.desc}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {project.plans && (
            <section id="section-plans" className="flex scroll-mt-20 flex-col gap-3">
              <h2 className="m-0 font-display text-[1.38rem] font-medium leading-[1.28] tracking-[-0.024em] text-[var(--text)]">
                Roadmap
              </h2>
              <p className="m-0 text-[15px] leading-[1.76] text-[var(--text-secondary)]">
                {project.plans}
              </p>
            </section>
          )}

          {/* Bottom Continue Exploring cards */}
          {(prevProject || nextProject) && (
            <nav
              aria-label="More projects"
              className="mt-4 flex flex-col gap-3 border-t border-[var(--border)] pt-8"
            >
              <span className="font-mono text-[10.5px] font-medium tracking-[0.08em] uppercase text-[var(--text-dim)]">
                More projects
              </span>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {prevProject && (
                  <Link
                    href={`/projects/${prevProject.id}`}
                    className="group flex items-center gap-3.5 rounded-[8px] border border-[var(--border)] bg-[var(--bg-elevated)]/45 p-3 no-underline transition-colors hover:border-[var(--border-hover)] hover:bg-[var(--bg-elevated)]"
                  >
                    {prevProject.image && (
                      <div className="relative aspect-[16/9] w-20 shrink-0 overflow-hidden rounded-[5px] border border-[var(--border)] bg-[var(--bg-surface)]">
                        <Image
                          src={prevProject.image}
                          alt=""
                          fill
                          sizes="80px"
                          className="object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                        />
                      </div>
                    )}
                    <div className="flex min-w-0 flex-1 flex-col gap-1">
                      <span className="inline-flex items-center gap-1 font-mono text-[10.5px] text-[var(--text-dim)]">
                        <ArrowLeft size={11} aria-hidden="true" />
                        Previous
                      </span>
                      <span className="line-clamp-2 text-[13.5px] leading-snug font-medium text-[var(--text)]">
                        {prevProject.title}
                      </span>
                    </div>
                  </Link>
                )}

                {nextProject && (
                  <Link
                    href={`/projects/${nextProject.id}`}
                    className={`group flex items-center gap-3.5 rounded-[8px] border border-[var(--border)] bg-[var(--bg-elevated)]/45 p-3 no-underline transition-colors hover:border-[var(--border-hover)] hover:bg-[var(--bg-elevated)] ${
                      !prevProject ? 'sm:col-span-2' : ''
                    }`}
                  >
                    {nextProject.image && (
                      <div className="relative aspect-[16/9] w-20 shrink-0 overflow-hidden rounded-[5px] border border-[var(--border)] bg-[var(--bg-surface)]">
                        <Image
                          src={nextProject.image}
                          alt=""
                          fill
                          sizes="80px"
                          className="object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                        />
                      </div>
                    )}
                    <div className="flex min-w-0 flex-1 flex-col gap-1">
                      <span className="inline-flex items-center gap-1 font-mono text-[10.5px] text-[var(--text-dim)]">
                        Next
                        <ArrowRight size={11} aria-hidden="true" />
                      </span>
                      <span className="line-clamp-2 text-[13.5px] leading-snug font-medium text-[var(--text)]">
                        {nextProject.title}
                      </span>
                    </div>
                  </Link>
                )}
              </div>
            </nav>
          )}
        </div>

        {/* Right sticky rail: Stack pills, ON THIS PAGE, AI TOOLS, Links */}
        <aside
          aria-label="Project details and tools"
          className="flex flex-col gap-7 border-t border-[var(--border)] pt-7 lg:sticky lg:top-12 lg:border-t-0 lg:pt-0"
        >
          {/* Tech Stack pills */}
          {project.techNames.length > 0 && (
            <div className="flex flex-col gap-2.5">
              <p className="m-0 font-mono text-[10.5px] font-medium tracking-[0.08em] uppercase text-[var(--text-dim)]">
                Built with
              </p>
              <div className="flex flex-wrap gap-1.5">
                {project.techNames.map((tech) => (
                  <Link
                    key={tech}
                    href={`/projects?tech=${encodeURIComponent(tech)}`}
                    className="rounded-full border border-[var(--border)] bg-[var(--bg-elevated)]/60 px-2.5 py-0.5 font-mono text-[10.5px] tracking-[0.01em] text-[var(--text-secondary)] no-underline transition-colors hover:border-[var(--border-hover)] hover:text-[var(--text)]"
                  >
                    {tech}
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* ON THIS PAGE */}
          {tocSections.length > 0 && (
            <div className="flex flex-col gap-2.5">
              <p className="m-0 font-mono text-[10.5px] font-medium tracking-[0.08em] uppercase text-[var(--text-dim)]">
                On this page
              </p>
              <nav aria-label="On this page">
                <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
                  {tocSections.map((sec) => {
                    const isActive = activeId === sec.id;
                    return (
                      <li key={sec.id}>
                        <a
                          href={`#${sec.id}`}
                          onClick={(event) => {
                            event.preventDefault();
                            handleJump(sec.id);
                          }}
                          aria-current={isActive ? 'location' : undefined}
                          className={`block text-[12.5px] leading-[1.45] no-underline transition-colors duration-150 ${
                            isActive
                              ? 'font-medium text-[var(--text)]'
                              : 'text-[var(--text-secondary)] hover:text-[var(--text)]'
                          }`}
                        >
                          {sec.label}
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </nav>
            </div>
          )}

          {/* AI TOOLS */}
          <div className="flex flex-col gap-2.5">
            <p className="m-0 font-mono text-[10.5px] font-medium tracking-[0.08em] uppercase text-[var(--text-dim)]">
              AI tools
            </p>
            <div className="flex flex-col items-start gap-2">
              <button
                type="button"
                onClick={handleAskPortfolioAi}
                className="inline-flex cursor-pointer items-center gap-2 bg-transparent p-0 text-left text-[12.5px] text-[var(--text-secondary)] transition-colors hover:text-[var(--text)]"
              >
                <BurnIcon size={13.5} className="shrink-0" />
                <span>Ask Portfolio AI</span>
              </button>

              <a
                href={`https://chatgpt.com/?q=${encodeURIComponent(externalAiPrompt)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-[12.5px] text-[var(--text-secondary)] no-underline transition-colors hover:text-[var(--text)]"
              >
                <OpenAiGlyph />
                <span>Ask ChatGPT</span>
              </a>

              <a
                href={`https://claude.ai/new?q=${encodeURIComponent(externalAiPrompt)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-[12.5px] text-[var(--text-secondary)] no-underline transition-colors hover:text-[var(--text)]"
              >
                <ClaudeGlyph />
                <span>Ask Claude</span>
              </a>

              <button
                type="button"
                onClick={handleCopyMarkdown}
                className="inline-flex cursor-pointer items-center gap-2 bg-transparent p-0 text-left text-[12.5px] text-[var(--text-secondary)] transition-colors hover:text-[var(--text)]"
              >
                {copiedMd ? (
                  <Check size={13.5} className="shrink-0 text-[var(--accent-success)]" />
                ) : (
                  <Copy size={13.5} className="shrink-0" />
                )}
                <span>{copiedMd ? 'Copied Markdown' : 'Copy as Markdown'}</span>
              </button>
            </div>
          </div>

          {/* Links & Copy URL */}
          <div className="flex flex-col gap-2">
            <p className="m-0 font-mono text-[10.5px] font-medium tracking-[0.08em] uppercase text-[var(--text-dim)]">
              Links
            </p>
            <div className="flex flex-col items-start gap-2">
              {hasLiveUrl && (
                <a
                  href={project.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-[12.5px] text-[var(--text-secondary)] no-underline transition-colors hover:text-[var(--text)]"
                >
                  <ExternalLink size={13.5} className="shrink-0" aria-hidden="true" />
                  <span>Live deployment</span>
                </a>
              )}
              {hasRepoUrl && (
                <a
                  href={project.repo}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-[12.5px] text-[var(--text-secondary)] no-underline transition-colors hover:text-[var(--text)]"
                >
                  <FiGithub size={13.5} className="shrink-0" aria-hidden="true" />
                  <span>Source repository</span>
                </a>
              )}
              <button
                type="button"
                onClick={handleCopyLink}
                className="inline-flex cursor-pointer items-center gap-2 bg-transparent p-0 text-left text-[12.5px] text-[var(--text-secondary)] transition-colors hover:text-[var(--text)]"
              >
                {copiedUrl ? (
                  <Check size={13.5} className="shrink-0 text-[var(--accent-success)]" />
                ) : (
                  <Link2 size={13.5} className="shrink-0" aria-hidden="true" />
                )}
                <span>{copiedUrl ? 'Copied link' : 'Copy link'}</span>
              </button>
            </div>
          </div>
        </aside>
      </div>
    </article>
  );
}
