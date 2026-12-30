'use client';

import { useCallback, useMemo, useState, useSyncExternalStore } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Search, X } from 'lucide-react';
import type { MarkdownPost } from '@/features/blog/lib/markdown-posts';
import { profile } from '@/entities/profile';

interface BlogListClientProps {
  posts: MarkdownPost[];
}

function formatSupabaseDate(isoDate: string, fallback: string): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return fallback;
  return parsed.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function formatMinuteRead(readTime: string): string {
  return readTime.replace(/\bmin read\b/i, 'minute read');
}

const FILTER_EVENT = 'drme:blog-url-filter';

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

function SupabaseGridCard({ post }: { post: MarkdownPost }) {
  return (
    <Link
      href={`/blog/${post.slug}`}
      data-cursor="view"
      data-cursor-label="Read"
      className="group flex min-w-0 flex-col no-underline outline-none focus-visible:rounded-[8px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--geist-focus)]"
    >
      <div className="relative aspect-[16/9] w-full overflow-hidden rounded-[8px] border border-[var(--border)] bg-[var(--bg-elevated)] transition-colors duration-200 group-hover:border-[var(--border-hover)]">
        {post.coverImage && (
          <Image
            src={post.coverImage}
            alt={post.title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 340px"
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        )}
      </div>

      <div className="mt-3.5 flex items-center gap-2 text-[12px] text-[var(--text-dim)]">
        <time dateTime={post.date}>{formatSupabaseDate(post.date, post.formattedDate)}</time>
        <span aria-hidden="true">·</span>
        <span>{formatMinuteRead(post.readTime)}</span>
      </div>

      <h2 className="m-0 mt-1.5 line-clamp-2 font-display text-[1.12rem] font-medium leading-[1.3] tracking-[-0.02em] text-[var(--text)] transition-colors group-hover:text-[var(--accent-secondary)]">
        {post.title}
      </h2>

      <p className="m-0 mt-1.5 line-clamp-2 text-[13.5px] leading-[1.58] text-[var(--text-secondary)]">
        {post.excerpt}
      </p>

      <div className="mt-3.5 flex items-center justify-between gap-2 pt-0.5">
        <span className="inline-flex items-center gap-2">
          <span className="relative size-5 shrink-0 overflow-hidden rounded-full border border-[var(--border)] bg-[var(--bg-elevated)]">
            <Image
              src="/images/about-ps1-v2.webp"
              alt=""
              fill
              sizes="20px"
              className="object-cover"
            />
          </span>
          <span className="text-[12px] text-[var(--text-secondary)]">{profile.name}</span>
        </span>

        <span className="rounded-full border border-[var(--border)] bg-[var(--bg-elevated)]/60 px-2 py-0.5 font-mono text-[10px] text-[var(--text-dim)]">
          {post.category}
        </span>
      </div>
    </Link>
  );
}

export function BlogListClient({ posts }: BlogListClientProps) {
  const [query, setQuery] = useState('');
  const rawSearch = useSyncExternalStore(
    subscribeUrlSearch,
    getUrlSearchSnapshot,
    getServerUrlSearchSnapshot,
  );

  const categories = useMemo(() => {
    const unique = [...new Set(posts.map((post) => post.category))];
    return ['All', ...unique];
  }, [posts]);

  const { activeCategory, activeTag } = useMemo(() => {
    const params = new URLSearchParams(rawSearch);
    const catParam = params.get('category');
    const tagParam = params.get('tag');
    const matchedCategory =
      catParam && categories.some((c) => c.toLowerCase() === catParam.toLowerCase())
        ? (categories.find((c) => c.toLowerCase() === catParam.toLowerCase()) ?? 'All')
        : 'All';
    return { activeCategory: matchedCategory, activeTag: tagParam || null };
  }, [rawSearch, categories]);

  const updateUrlFilter = useCallback((nextCategory: string, nextTag: string | null) => {
    const params = new URLSearchParams();
    if (nextCategory !== 'All') params.set('category', nextCategory);
    if (nextTag) params.set('tag', nextTag);
    const qs = params.toString();
    window.history.replaceState(null, '', qs ? `/blog?${qs}` : '/blog');
    window.dispatchEvent(new Event(FILTER_EVENT));
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((post) => {
      if (activeCategory !== 'All' && post.category !== activeCategory) return false;
      if (
        activeTag &&
        !post.tags.some((tag) => tag.toLowerCase() === activeTag.toLowerCase())
      ) {
        return false;
      }
      if (!q) return true;
      return (
        post.title.toLowerCase().includes(q) ||
        post.excerpt.toLowerCase().includes(q) ||
        post.tags.some((tag) => tag.toLowerCase().includes(q))
      );
    });
  }, [posts, activeCategory, activeTag, query]);

  const isDefaultOverview =
    activeCategory === 'All' && !activeTag && !query.trim() && filtered.length > 0;
  const featuredPost = isDefaultOverview ? filtered[0] : null;
  const gridPosts = isDefaultOverview ? filtered.slice(1) : filtered;

  return (
    <div className="mx-auto flex w-full max-w-[1080px] flex-col gap-10 px-5 pt-10 pb-20 md:px-8 md:pt-14 md:pb-28">
      {/* Featured Hero Post (Supabase top split) */}
      {featuredPost && (
        <Link
          href={`/blog/${featuredPost.slug}`}
          data-cursor="view"
          data-cursor-label="Read"
          className="group grid grid-cols-1 items-center gap-6 no-underline outline-none focus-visible:rounded-[8px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--geist-focus)] lg:grid-cols-[minmax(0,1.18fr)_minmax(0,0.82fr)] lg:gap-11"
        >
          <div className="relative aspect-[16/9] w-full overflow-hidden rounded-[8px] border border-[var(--border)] bg-[var(--bg-elevated)] transition-colors duration-200 group-hover:border-[var(--border-hover)]">
            {featuredPost.coverImage && (
              <Image
                src={featuredPost.coverImage}
                alt={featuredPost.title}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 600px"
                className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.025]"
              />
            )}
          </div>

          <div className="flex min-w-0 flex-col items-start">
            <div className="flex flex-wrap items-center gap-2 text-[12.5px] text-[var(--text-dim)]">
              <span className="rounded-full border border-[var(--border)] bg-[var(--bg-elevated)]/60 px-2.5 py-0.5 font-mono text-[10.5px] text-[var(--text-secondary)]">
                {featuredPost.category}
              </span>
              <span aria-hidden="true">·</span>
              <time dateTime={featuredPost.date}>
                {formatSupabaseDate(featuredPost.date, featuredPost.formattedDate)}
              </time>
              <span aria-hidden="true">·</span>
              <span>{formatMinuteRead(featuredPost.readTime)}</span>
            </div>

            <h1 className="m-0 mt-3 font-display text-[clamp(1.65rem,3vw,2.35rem)] font-medium leading-[1.16] tracking-[-0.03em] text-[var(--text)] transition-colors group-hover:text-[var(--accent-secondary)]">
              {featuredPost.title}
            </h1>

            <p className="m-0 mt-3 line-clamp-3 text-[14.5px] leading-[1.66] text-[var(--text-secondary)]">
              {featuredPost.summary || featuredPost.excerpt}
            </p>

            <div className="mt-5 inline-flex items-center gap-2.5">
              <span className="relative size-7 shrink-0 overflow-hidden rounded-full border border-[var(--border)] bg-[var(--bg-elevated)]">
                <Image
                  src="/images/about-ps1-v2.webp"
                  alt=""
                  fill
                  sizes="28px"
                  className="object-cover"
                />
              </span>
              <span className="flex flex-col leading-tight">
                <span className="text-[12.5px] font-medium text-[var(--text)]">
                  {profile.name}
                </span>
                <span className="text-[11px] text-[var(--text-dim)]">Full-Stack Engineer</span>
              </span>
            </div>
          </div>
        </Link>
      )}

      {!featuredPost && (
        <header className="flex flex-col gap-1.5">
          <h1 className="m-0 font-display text-[clamp(1.85rem,3.4vw,2.5rem)] font-medium leading-[1.14] tracking-[-0.03em] text-[var(--text)]">
            Blog
          </h1>
          <p className="m-0 text-[14.5px] text-[var(--text-secondary)]">
            Notes on systems, frontend architecture, and reverse-engineering — written from real
            builds.
          </p>
        </header>
      )}

      {/* Horizontal category pills + search bar (Supabase toolbar) */}
      <div className="flex flex-col gap-3 border-y border-[var(--border)] py-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          <div role="tablist" aria-label="Filter posts by category" className="flex flex-wrap gap-1.5">
            {categories.map((cat) => {
              const active = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => updateUrlFilter(cat, activeTag)}
                  className={`inline-flex min-h-8 cursor-pointer items-center rounded-full border px-3 py-1 text-[12px] font-medium transition-colors ${
                    active
                      ? 'border-[var(--text)] bg-[var(--text)] text-[var(--bg)]'
                      : 'border-[var(--border)] bg-transparent text-[var(--text-secondary)] hover:border-[var(--border-hover)] hover:text-[var(--text)]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {activeTag && (
            <button
              type="button"
              onClick={() => updateUrlFilter(activeCategory, null)}
              className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[var(--border-hover)] bg-[var(--bg-elevated)] px-2.5 py-1 font-mono text-[11px] text-[var(--text)] transition-colors hover:border-[var(--text)]"
            >
              <span>#{activeTag}</span>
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
            placeholder="Search posts…"
            aria-label="Search blog posts"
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

      {/* 3-column Supabase card grid */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-[8px] border border-[var(--border)] px-6 py-14 text-center">
          <p className="m-0 text-[13.5px] text-[var(--text-secondary)]">
            No posts match your current filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              updateUrlFilter('All', null);
            }}
            className="cursor-pointer rounded-[6px] border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-1 text-[12px] text-[var(--text)] transition-colors hover:border-[var(--border-hover)]"
          >
            Reset filters
          </button>
        </div>
      ) : (
        gridPosts.length > 0 && (
          <div className="grid grid-cols-1 gap-x-7 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {gridPosts.map((post) => (
              <SupabaseGridCard key={post.slug} post={post} />
            ))}
          </div>
        )
      )}
    </div>
  );
}
