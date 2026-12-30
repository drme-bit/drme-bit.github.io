'use client';

import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';

export interface BlogCardPost {
  slug: string;
  title: string;
  category: string;
  formattedDate: string;
  readTime: string;
  excerpt: string;
  tags: string[];
  featured?: boolean;
  coverImage?: string;
}

interface BlogCardProps {
  post: BlogCardPost;
  large?: boolean;
}

/**
 * Minimalist thumbnail-first blog card:
 * 16:9 cover with overlaid title, read-time badge, and corner action icon;
 * single metadata line and clean excerpt below with no extra card box.
 */
export function BlogCard({ post, large = false }: BlogCardProps) {
  const metaParts = [
    post.category,
    post.formattedDate,
    ...(post.featured ? ['Featured'] : []),
    ...post.tags.slice(0, 2),
  ];

  return (
    <Link
      href={`/blog/${post.slug}`}
      data-cursor="view"
      data-cursor-label="Read"
      className="group flex min-w-0 flex-col no-underline outline-none focus-visible:rounded-[8px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--geist-focus)]"
    >
      {/* 16:9 Thumbnail with overlaid title & action icon */}
      <div className="relative aspect-[16/9] w-full overflow-hidden rounded-[8px] border border-[var(--border)] bg-[#0e0f14] transition-colors duration-200 group-hover:border-[var(--text)]">
        {post.coverImage && (
          /* eslint-disable-next-line @next/next/no-img-element -- static/SVG covers render crisply */
          <img
            src={post.coverImage}
            alt=""
            aria-hidden="true"
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.035]"
          />
        )}

        {/* Smooth bottom dark scrim so white title stays effortlessly legible */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,rgba(8,9,12,0.92)_0%,rgba(8,9,12,0.52)_42%,rgba(8,9,12,0.12)_76%,rgba(8,9,12,0.04)_100%)]"
        />

        {/* Top-right read time badge */}
        <span className="pointer-events-none absolute top-3.5 right-4 font-mono text-[11px] font-medium tracking-[0.02em] text-white/80">
          {post.readTime}
        </span>

        {/* Bottom row: bold white title + circular corner action button */}
        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-4 sm:p-5">
          <h3
            className={`m-0 line-clamp-2 font-display font-bold leading-[1.12] tracking-[-0.03em] text-white ${
              large ? 'text-[clamp(1.35rem,2.4vw,1.9rem)]' : 'text-[clamp(1.15rem,1.7vw,1.45rem)]'
            }`}
          >
            {post.title}
          </h3>

          <span
            aria-hidden="true"
            className="flex size-9 shrink-0 items-center justify-center rounded-full border border-white/30 bg-black/35 text-white backdrop-blur-sm transition-all duration-200 group-hover:border-white group-hover:bg-white group-hover:text-black"
          >
            <ArrowUpRight
              size={15}
              className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            />
          </span>
        </div>
      </div>

      {/* Minimalist metadata + excerpt underneath */}
      <div className="mt-3 flex flex-col gap-1.5 px-0.5">
        <p className="m-0 truncate text-[12.5px] text-[var(--text-dim)]">
          {metaParts.join(' · ')}
        </p>
        <p className="m-0 line-clamp-2 text-[13.5px] leading-[1.58] text-[var(--text-secondary)]">
          {post.excerpt}
        </p>
      </div>
    </Link>
  );
}

/**
 * Compact horizontal blog row:
 * 16:9 thumbnail on the left, metadata + title + description directly to its right.
 */
export function BlogRowCard({ post }: { post: BlogCardPost }) {
  return (
    <Link
      href={`/blog/${post.slug}`}
      data-cursor="view"
      data-cursor-label="Read"
      className="group flex flex-col gap-3.5 py-4 no-underline outline-none first:pt-0 last:pb-0 focus-visible:rounded-[8px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--geist-focus)] sm:flex-row sm:items-center sm:gap-4"
    >
      <div className="relative aspect-[16/9] w-full shrink-0 overflow-hidden rounded-[8px] border border-[var(--border)] bg-[#0e0f14] transition-colors duration-200 group-hover:border-[var(--text)] sm:w-[168px]">
        {post.coverImage && (
          /* eslint-disable-next-line @next/next/no-img-element -- static/SVG covers render crisply */
          <img
            src={post.coverImage}
            alt=""
            aria-hidden="true"
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
          />
        )}
        <span className="pointer-events-none absolute right-2 bottom-1.5 rounded-[4px] bg-black/65 px-1.5 py-0.5 font-mono text-[9.5px] text-white/85 backdrop-blur-xs">
          {post.readTime}
        </span>
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <p className="m-0 truncate text-[11.5px] text-[var(--text-dim)]">
          {post.category} · {post.formattedDate}
        </p>

        <div className="flex items-start justify-between gap-2">
          <h3 className="m-0 line-clamp-2 font-display text-[1.02rem] font-semibold leading-[1.25] tracking-[-0.02em] text-[var(--text)] transition-colors group-hover:text-[var(--text)]">
            {post.title}
          </h3>
          <ArrowUpRight
            size={14}
            aria-hidden="true"
            className="mt-0.5 shrink-0 text-[var(--text-dim)] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--text)]"
          />
        </div>

        <p className="m-0 line-clamp-2 text-[13px] leading-[1.52] text-[var(--text-secondary)]">
          {post.excerpt}
        </p>
      </div>
    </Link>
  );
}
