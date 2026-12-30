'use client';

import { useCallback, useMemo, useState, useSyncExternalStore } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Search, X } from 'lucide-react';
import { FiGithub } from '@/shared/ui/Icon';
import { projects } from '@/features/projects/lib/registry';
import { STATUS_META } from '@/features/projects/lib/constants';
import type { Project } from '@/features/projects/lib/project-repository';
import { profile } from '@/entities/profile';

const STATUS_DOT: Record<string, string> = {
  ACTIVE: 'bg-[var(--accent-success)]',
  PAUSED: 'bg-[var(--accent-warm)]',
  DEPRECATED: 'bg-[var(--text-dim)]',
};

const STATUS_TABS = [
  { id: 'all', label: 'All' },
  { id: 'active', label: 'In development' },
  { id: 'paused', label: 'On hold' },
  { id: 'deprecated', label: 'Archived' },
] as const;

const FILTER_EVENT = 'drme:projects-url-filter';

function subscribeUrlSearch(onStoreChange: () => void) {
  window.addEventListener('popstate', onStoreChange);
  window.addEventListener(FILTER_EVENT, onStoreChange);
  return () => {
    window.removeEventListener('popstate', onStoreChange);
    window.removeEventListener(FILTER_EVENT, onStoreChange);
  };
}

function getUrlSearchSnapshot() {
  return window.location.search;
}

function getServerUrlSearchSnapshot() {
  return '';
}

function ProjectGridCard({ project }: { project: Project }) {
  const status = STATUS_META[project.status] ?? STATUS_META.ACTIVE;
  const cover = project.image || project.images[0];
  const hasLiveUrl = Boolean(project.url && project.url !== '#');
  const hasRepoUrl = Boolean(project.repo);

  return (
    <article className="group flex min-w-0 flex-col rounded-[8px] border border-[var(--border)] bg-[var(--bg-elevated)]/35 p-3.5 transition-colors duration-200 hover:border-[var(--border-hover)] hover:bg-[var(--bg-elevated)]/65">
      <Link
        href={`/projects/${project.id}`}
        data-cursor="view"
        data-cursor-label="Inspect"
        className="relative aspect-[16/9] w-full overflow-hidden rounded-[6px] border border-[var(--border)] bg-[var(--bg-surface)] no-underline outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--geist-focus)]"
      >
        {cover && (
          <Image
            src={cover}
            alt={project.title}
            fill
            sizes="(max-width: 768px) 100vw, 500px"
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        )}
      </Link>

      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[var(--text-secondary)]">
          <span
            aria-hidden="true"
            className={`size-1.5 rounded-full ${STATUS_DOT[project.status] ?? STATUS_DOT.ACTIVE}`}
          />
          {status.label}
        </span>

        <div className="flex flex-wrap gap-1">
          {project.techNames.slice(0, 3).map((tech) => (
            <span
              key={tech}
              className="rounded-full border border-[var(--border)] bg-[var(--bg)]/65 px-2 py-0.5 font-mono text-[10px] text-[var(--text-dim)]"
            >
              {tech}
            </span>
          ))}
          {project.techNames.length > 3 && (
            <span className="rounded-full border border-[var(--border)] bg-[var(--bg)]/65 px-2 py-0.5 font-mono text-[10px] text-[var(--text-dim)]">
              +{project.techNames.length - 3}
            </span>
          )}
        </div>
      </div>

      <Link
        href={`/projects/${project.id}`}
        className="mt-2 no-underline outline-none"
      >
        <h2 className="m-0 font-display text-[1.16rem] font-medium leading-[1.28] tracking-[-0.02em] text-[var(--text)] transition-colors group-hover:text-[var(--accent-secondary)]">
          {project.title}
        </h2>
      </Link>

      <p className="m-0 mt-1.5 line-clamp-2 flex-1 text-[13.5px] leading-[1.6] text-[var(--text-secondary)]">
        {project.desc}
      </p>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-3 text-[12.5px]">
        <Link
          href={`/projects/${project.id}`}
          className="inline-flex items-center gap-1 font-medium text-[var(--text)] no-underline transition-colors hover:text-[var(--accent-secondary)]"
        >
          <span>Case study</span>
          <ArrowRight size={13} aria-hidden="true" />
        </Link>

        <div className="flex items-center gap-3 text-[var(--text-dim)]">
          {hasLiveUrl && (
            <a
              href={project.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[var(--text-secondary)] no-underline transition-colors hover:text-[var(--text)]"
            >
              <span>Live</span>
              <ArrowUpRight size={12.5} aria-hidden="true" />
            </a>
          )}
          {hasRepoUrl && (
            <a
              href={project.repo}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[var(--text-secondary)] no-underline transition-colors hover:text-[var(--text)]"
            >
              <FiGithub size={12.5} aria-hidden="true" />
              <span>Code</span>
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

export function ProjectsIndexClient() {
  const allProjects = projects.all;
  const [query, setQuery] = useState('');
  const rawSearch = useSyncExternalStore(
    subscribeUrlSearch,
    getUrlSearchSnapshot,
    getServerUrlSearchSnapshot,
  );

  const { activeStatus, activeTech } = useMemo(() => {
    const params = new URLSearchParams(rawSearch);
    const statusParam = (params.get('status') ?? 'all').toLowerCase();
    const validStatus = STATUS_TABS.some((t) => t.id === statusParam) ? statusParam : 'all';
    const techParam = params.get('tech');
    return { activeStatus: validStatus, activeTech: techParam || null };
  }, [rawSearch]);

  const updateUrlFilter = useCallback((nextStatus: string, nextTech: string | null) => {
    const params = new URLSearchParams();
    if (nextStatus !== 'all') params.set('status', nextStatus);
    if (nextTech) params.set('tech', nextTech);
    const qs = params.toString();
    window.history.replaceState(null, '', qs ? `/projects?${qs}` : '/projects');
    window.dispatchEvent(new Event(FILTER_EVENT));
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allProjects.filter((project) => {
      if (activeStatus !== 'all' && project.status.toLowerCase() !== activeStatus) return false;
      if (
        activeTech &&
        !project.techNames.some((t) => t.toLowerCase() === activeTech.toLowerCase())
      ) {
        return false;
      }
      if (!q) return true;
      return (
        project.title.toLowerCase().includes(q) ||
        project.desc.toLowerCase().includes(q) ||
        project.techNames.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [allProjects, activeStatus, activeTech, query]);

  const isDefaultOverview =
    activeStatus === 'all' && !activeTech && !query.trim() && filtered.length > 0;
  const featured = isDefaultOverview ? filtered[0] : null;
  const restProjects = isDefaultOverview ? filtered.slice(1) : filtered;
  const featuredStatus = featured
    ? (STATUS_META[featured.status] ?? STATUS_META.ACTIVE)
    : null;
  const featuredCover = featured ? featured.image || featured.images[0] : null;

  return (
    <div className="mx-auto flex w-full max-w-[1080px] flex-col gap-10 px-5 pt-10 pb-20 md:px-8 md:pt-14 md:pb-28">
      {/* Featured Flagship Case Study (Supabase top split) */}
      {featured && featuredStatus && (
        <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-[minmax(0,1.18fr)_minmax(0,0.82fr)] lg:gap-11">
          <Link
            href={`/projects/${featured.id}`}
            data-cursor="view"
            data-cursor-label="Inspect"
            className="group relative aspect-[16/9] w-full overflow-hidden rounded-[8px] border border-[var(--border)] bg-[var(--bg-elevated)] no-underline outline-none transition-colors duration-200 hover:border-[var(--border-hover)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--geist-focus)]"
          >
            {featuredCover && (
              <Image
                src={featuredCover}
                alt={featured.title}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 600px"
                className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.025]"
              />
            )}
          </Link>

          <div className="flex min-w-0 flex-col items-start">
            <div className="flex flex-wrap items-center gap-2 text-[12px] text-[var(--text-dim)]">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--bg-elevated)]/60 px-2.5 py-0.5 font-mono text-[10.5px] text-[var(--text-secondary)]">
                <span
                  aria-hidden="true"
                  className={`size-1.5 rounded-full ${STATUS_DOT[featured.status] ?? STATUS_DOT.ACTIVE}`}
                />
                {featuredStatus.label}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono text-[11px] text-[var(--text-dim)]">Flagship build</span>
            </div>

            <Link href={`/projects/${featured.id}`} className="group mt-3 no-underline">
              <h1 className="m-0 font-display text-[clamp(1.65rem,3vw,2.35rem)] font-medium leading-[1.16] tracking-[-0.03em] text-[var(--text)] transition-colors group-hover:text-[var(--accent-secondary)]">
                {featured.title}
              </h1>
            </Link>

            <p className="m-0 mt-3 line-clamp-3 text-[14.5px] leading-[1.66] text-[var(--text-secondary)]">
              {featured.desc}
            </p>

            <div className="mt-4 flex flex-wrap gap-1.5">
              {featured.techNames.slice(0, 5).map((tech) => (
                <button
                  key={tech}
                  type="button"
                  onClick={() => updateUrlFilter(activeStatus, tech)}
                  className="cursor-pointer rounded-full border border-[var(--border)] bg-[var(--bg-elevated)]/60 px-2.5 py-0.5 font-mono text-[10.5px] text-[var(--text-secondary)] transition-colors hover:border-[var(--border-hover)] hover:text-[var(--text)]"
                >
                  {tech}
                </button>
              ))}
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Link
                href={`/projects/${featured.id}`}
                className="inline-flex h-8 items-center gap-1.5 rounded-[6px] bg-[var(--text)] px-3 text-[12.5px] font-medium text-[var(--bg)] no-underline transition-opacity hover:opacity-90"
              >
                <span>Read case study</span>
                <ArrowRight size={13} aria-hidden="true" />
              </Link>
              {featured.url && featured.url !== '#' && (
                <a
                  href={featured.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-8 items-center gap-1.5 rounded-[6px] border border-[var(--border)] bg-[var(--bg-elevated)]/60 px-3 text-[12.5px] font-medium text-[var(--text-secondary)] no-underline transition-colors hover:border-[var(--border-hover)] hover:text-[var(--text)]"
                >
                  <span>Live</span>
                  <ArrowUpRight size={13} aria-hidden="true" />
                </a>
              )}
              <span className="ml-1 hidden items-center gap-2 sm:inline-flex">
                <span className="relative size-6 shrink-0 overflow-hidden rounded-full border border-[var(--border)] bg-[var(--bg-elevated)]">
                  <Image
                    src="/images/about-ps1-v2.webp"
                    alt=""
                    fill
                    sizes="24px"
                    className="object-cover"
                  />
                </span>
                <span className="text-[12px] text-[var(--text-dim)]">{profile.name}</span>
              </span>
            </div>
          </div>
        </div>
      )}

      {!featured && (
        <header className="flex flex-col gap-1.5">
          <h1 className="m-0 font-display text-[clamp(1.85rem,3.4vw,2.5rem)] font-medium leading-[1.14] tracking-[-0.03em] text-[var(--text)]">
            Projects
          </h1>
          <p className="m-0 text-[14.5px] text-[var(--text-secondary)]">
            Products, infrastructure tools, and multiplayer game systems shaped by real use.
          </p>
        </header>
      )}

      {/* Horizontal status pills + active tech chip + search bar */}
      <div className="flex flex-col gap-3 border-y border-[var(--border)] py-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          <div role="tablist" aria-label="Filter projects by status" className="flex flex-wrap gap-1.5">
            {STATUS_TABS.map((tab) => {
              const active = activeStatus === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => updateUrlFilter(tab.id, activeTech)}
                  className={`inline-flex min-h-8 cursor-pointer items-center rounded-full border px-3 py-1 text-[12px] font-medium transition-colors ${
                    active
                      ? 'border-[var(--text)] bg-[var(--text)] text-[var(--bg)]'
                      : 'border-[var(--border)] bg-transparent text-[var(--text-secondary)] hover:border-[var(--border-hover)] hover:text-[var(--text)]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {activeTech && (
            <button
              type="button"
              onClick={() => updateUrlFilter(activeStatus, null)}
              className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[var(--border-hover)] bg-[var(--bg-elevated)] px-2.5 py-1 font-mono text-[11px] text-[var(--text)] transition-colors hover:border-[var(--text)]"
            >
              <span>#{activeTech}</span>
              <X size={11} aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="relative w-full sm:w-64">
          <Search
            size={13.5}
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[var(--text-dim)]"
          />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search projects or stack…"
            aria-label="Search projects"
            className="h-9 w-full rounded-[6px] border border-[var(--border)] bg-[var(--bg-elevated)]/55 pr-8 pl-8.5 text-base text-[var(--text)] outline-none transition-colors placeholder:text-[var(--text-dim)] focus:border-[var(--border-hover)] focus:bg-[var(--bg)] sm:h-8.5 sm:text-[13px]"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute top-1/2 right-2 flex size-5 -translate-y-1/2 cursor-pointer items-center justify-center rounded-[4px] text-[var(--text-dim)] hover:bg-[var(--glass-hover)] hover:text-[var(--text)]"
            >
              <X size={12} />
            </button>
          )}
        </div>
      </div>

      {/* 2-column structured case study grid */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-[8px] border border-[var(--border)] px-6 py-14 text-center">
          <p className="m-0 text-[13.5px] text-[var(--text-secondary)]">
            No projects match your current filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              updateUrlFilter('all', null);
            }}
            className="cursor-pointer rounded-[6px] border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-1 text-[12px] text-[var(--text)] transition-colors hover:border-[var(--border-hover)]"
          >
            Reset filters
          </button>
        </div>
      ) : (
        restProjects.length > 0 && (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {restProjects.map((project) => (
              <ProjectGridCard key={project.id} project={project} />
            ))}
          </div>
        )
      )}
    </div>
  );
}
