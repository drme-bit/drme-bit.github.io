'use client';

import Image from 'next/image';
import Link from 'next/link';
import { FiArrowRight, FiArrowUpRight, FiExternalLink, FiGithub } from '@/shared/ui/Icon';
import { TransitionLink } from '@/features/transitions';
import { Blog } from '@/features/blog/ui/Blog';
import { projects } from '../lib/registry';
import { STATUS_META } from '../lib/constants';
import type { Project } from '../lib/project-repository';
import ProjectsHero from './ProjectsHero';

const STATUS_DOT: Record<string, string> = {
  ACTIVE: 'bg-[var(--accent-success)]',
  PAUSED: 'bg-[var(--accent-warm)]',
  DEPRECATED: 'bg-[var(--text-dim)]',
};

function ProjectGallery({
  projectId,
  title,
  images,
  priority,
}: {
  projectId: string;
  title: string;
  images: string[];
  priority: boolean;
}) {
  const visibleImages = images.slice(0, 3);
  const hasSideImages = visibleImages.length > 1;

  if (visibleImages.length === 0) return null;

  return (
    <TransitionLink
      href={`/projects/${projectId}`}
      data-cursor="view"
      data-cursor-label="Inspect"
      className={`grid aspect-[1.48] gap-2 no-underline outline-none focus-visible:rounded-[8px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--geist-focus)] max-[900px]:aspect-[1.28] max-[560px]:aspect-[1.05] max-[560px]:gap-1.5 ${
        hasSideImages ? 'grid-cols-[minmax(0,1.38fr)_minmax(0,0.72fr)] grid-rows-2' : 'grid-cols-1'
      }`}
    >
      {visibleImages.map((src, index) => {
        const spansRows = hasSideImages && (index === 0 || visibleImages.length === 2);
        return (
          <figure
            key={src}
            className={`group/image relative m-0 min-h-0 min-w-0 overflow-hidden rounded-[8px] border border-[var(--border)] bg-[var(--bg-elevated)] transition-colors duration-200 hover:border-[var(--border-hover)] ${
              spansRows ? 'row-span-2' : ''
            }`}
          >
            <Image
              src={src}
              alt={`${title} — screen ${index + 1}`}
              fill
              sizes="(max-width: 900px) 92vw, 58vw"
              priority={priority && index === 0}
              className="object-cover transition-transform duration-700 ease-out group-hover/image:scale-[1.035] motion-reduce:transition-none"
            />
          </figure>
        );
      })}
    </TransitionLink>
  );
}

function ProjectStory({ project, index }: { project: Project; index: number }) {
  const status = STATUS_META[project.status] ?? STATUS_META.ACTIVE;
  const images = project.images.length > 0 ? project.images : project.image ? [project.image] : [];
  const isReversed = index % 2 === 1;

  return (
    <article className="grid min-w-0 gap-6 border-b border-[var(--border)] py-8 first:border-t sm:gap-8 sm:py-10 md:gap-10 md:py-13 lg:grid-cols-[minmax(260px,0.8fr)_minmax(0,1.2fr)] lg:items-center lg:gap-14">
      <div className={`flex min-w-0 flex-col items-start ${isReversed ? 'lg:order-2' : ''}`}>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--bg-elevated)]/60 px-2.5 py-0.5 font-mono text-[10.5px] text-[var(--text-secondary)]">
          <span
            className={`size-1.5 rounded-full ${STATUS_DOT[project.status] ?? STATUS_DOT.ACTIVE}`}
            aria-hidden="true"
          />
          {status.label}
        </span>

        <TransitionLink
          href={`/projects/${project.id}`}
          className="group mt-3.5 no-underline outline-none"
        >
          <h3 className="m-0 max-w-[20ch] font-display text-[clamp(1.6rem,3vw,2.45rem)] font-medium leading-[1.12] tracking-[-0.03em] text-[var(--text)] transition-colors group-hover:text-[var(--accent-secondary)]">
            {project.title}
          </h3>
        </TransitionLink>

        <p className="mb-0 mt-3.5 max-w-[54ch] text-[0.94rem] leading-[1.72] text-[var(--text-secondary)]">
          {project.desc}
        </p>

        {project.features.length > 0 && (
          <ul className="mb-0 mt-4 flex list-none flex-col gap-1.5 p-0 text-[0.82rem] leading-[1.55] text-[var(--text-dim)]">
            {project.features.slice(0, 2).map((feature) => (
              <li key={feature} className="flex gap-2.5">
                <span
                  className="mt-[0.55em] size-1 shrink-0 rounded-full bg-[var(--accent-secondary)]"
                  aria-hidden="true"
                />
                {feature}
              </li>
            ))}
          </ul>
        )}

        {project.techNames.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {project.techNames.slice(0, 5).map((tech) => (
              <Link
                key={tech}
                href={`/projects?tech=${encodeURIComponent(tech)}`}
                className="rounded-full border border-[var(--border)] bg-[var(--bg-elevated)]/60 px-2.5 py-0.5 font-mono text-[10.5px] text-[var(--text-secondary)] no-underline transition-colors hover:border-[var(--border-hover)] hover:text-[var(--text)]"
              >
                {tech}
              </Link>
            ))}
            {project.techNames.length > 5 && (
              <span className="rounded-full border border-[var(--border)] bg-[var(--bg-elevated)]/40 px-2 py-0.5 font-mono text-[10.5px] text-[var(--text-dim)]">
                +{project.techNames.length - 5}
              </span>
            )}
          </div>
        )}

        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2.5 pt-1 text-[0.82rem]">
          <TransitionLink
            href={`/projects/${project.id}`}
            className="inline-flex items-center gap-1.5 font-medium text-[var(--text)] underline decoration-[color-mix(in_srgb,var(--text)_30%,transparent)] underline-offset-4 transition-colors hover:decoration-[var(--accent-secondary)] focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-secondary)]"
          >
            Read case study
            <FiArrowUpRight size={14} aria-hidden="true" />
          </TransitionLink>
          {project.url && project.url !== '#' && (
            <a
              href={project.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-[var(--text-dim)] underline decoration-[color-mix(in_srgb,var(--text)_20%,transparent)] underline-offset-4 transition-colors hover:text-[var(--text)] hover:decoration-[var(--text)]"
            >
              Live project <FiExternalLink size={13} aria-hidden="true" />
            </a>
          )}
          {project.repo && (
            <a
              href={project.repo}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-[var(--text-dim)] underline decoration-[color-mix(in_srgb,var(--text)_20%,transparent)] underline-offset-4 transition-colors hover:text-[var(--text)] hover:decoration-[var(--text)]"
            >
              Source <FiGithub size={13} aria-hidden="true" />
            </a>
          )}
        </div>
      </div>

      <div className={isReversed ? 'lg:order-1' : ''}>
        <ProjectGallery
          projectId={project.id}
          title={project.title}
          images={images}
          priority={index === 0}
        />
      </div>
    </article>
  );
}

export function Projects() {
  const allProjects = projects.all;

  return (
    <div className="relative w-full">
      <section
        className="w-full px-5 pt-12 pb-16 sm:px-6 md:px-8 md:pt-20 md:pb-24"
        aria-labelledby="projects-heading"
      >
        <div className="mx-auto w-full max-w-[1200px]">
          <ProjectsHero />
          <div>
            {allProjects.map((project, index) => (
              <ProjectStory key={project.id} project={project} index={index} />
            ))}
          </div>
          <div className="mt-8 flex justify-start">
            <TransitionLink
              href="/projects"
              className="inline-flex items-center gap-2 rounded-[6px] border border-[var(--border)] bg-[var(--bg-elevated)]/50 px-3.5 py-2 text-[13px] font-medium text-[var(--text-secondary)] no-underline transition-colors hover:border-[var(--border-hover)] hover:text-[var(--text)]"
            >
              <span>Browse all projects</span>
              <FiArrowRight size={13} aria-hidden="true" />
            </TransitionLink>
          </div>
        </div>
      </section>
      <Blog />
    </div>
  );
}
