'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, Check, Copy, Link2 } from 'lucide-react';
import type { MarkdownPost } from '@/features/blog/lib/markdown-posts';
import { MarkdownArticle } from '@/features/blog/ui/MarkdownArticle';
import { useNav } from '@/app/providers/NavProvider';
import { profile } from '@/entities/profile';
import { BurnIcon } from '@/widgets/assistant/BurnIcon';
import { scrollToTarget } from '@/widgets/smooth-scrolling/lenisStore';

interface PostPageClientProps {
  post: MarkdownPost;
  prev: MarkdownPost | null;
  next: MarkdownPost | null;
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

function XGlyph() {
  return (
    <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function LinkedInGlyph() {
  return (
    <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true">
      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
    </svg>
  );
}

export default function PostPageClient({ post, prev, next }: PostPageClientProps) {
  const { setPageConfig, setActiveSection } = useNav();
  const [activeId, setActiveId] = useState<string>(() => post.headings[0]?.id ?? '');
  const [copiedMd, setCopiedMd] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const mdTimerRef = useRef<number | null>(null);
  const urlTimerRef = useRef<number | null>(null);

  const tocHeadings = useMemo(() => post.headings, [post.headings]);

  // Wire headings into both the sticky "ON THIS PAGE" rail and the IDE navigation sidebar.
  useEffect(() => {
    const h2s = tocHeadings.filter((h) => h.level === 2);
    if (h2s.length > 0) {
      setPageConfig({
        contextItems: h2s.map((h) => ({
          id: h.id,
          label: h.text,
          type: 'section',
          targetId: h.id,
        })),
        onSectionClick: (id) => scrollToTarget(`#${id}`),
      });
    }

    if (tocHeadings.length === 0) {
      return () => setPageConfig(null);
    }

    const updateCurrentHeading = () => {
      let current = tocHeadings[0].id;
      for (const heading of tocHeadings) {
        const el = document.getElementById(heading.id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= 148) {
          current = heading.id;
        } else {
          break;
        }
      }
      setActiveId((prevId) => (prevId === current ? prevId : current));
      setActiveSection(current);
    };

    const raf = window.requestAnimationFrame(updateCurrentHeading);
    window.addEventListener('scroll', updateCurrentHeading, { passive: true, capture: true });
    window.addEventListener('resize', updateCurrentHeading, { passive: true });

    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('scroll', updateCurrentHeading, true);
      window.removeEventListener('resize', updateCurrentHeading);
      setPageConfig(null);
    };
  }, [tocHeadings, setPageConfig, setActiveSection]);

  useEffect(
    () => () => {
      if (mdTimerRef.current !== null) window.clearTimeout(mdTimerRef.current);
      if (urlTimerRef.current !== null) window.clearTimeout(urlTimerRef.current);
    },
    [],
  );

  const canonicalUrl = `https://drme.me/blog/${post.slug}`;

  const handleJump = useCallback((id: string) => {
    setActiveId(id);
    window.history.replaceState(null, '', `#${id}`);
    scrollToTarget(`#${id}`);
  }, []);

  const handleAskPortfolioAi = useCallback(() => {
    window.dispatchEvent(
      new CustomEvent('drme:ask-assistant', {
        detail: {
          prompt: `Summarize the key engineering takeaways of "${post.title}" and explain the core trade-offs.`,
        },
      }),
    );
  }, [post.title]);

  const externalAiPrompt = useMemo(
    () =>
      `Read and summarize the engineering post "${post.title}" by ${profile.name} (${canonicalUrl}). Highlight the architecture decisions and key takeaways.`,
    [post.title, canonicalUrl],
  );

  const handleCopyMarkdown = useCallback(async () => {
    const fullMarkdown = [
      `# ${post.title}`,
      '',
      `${formatSupabaseDate(post.date, post.formattedDate)} · ${formatMinuteRead(post.readTime)} · ${post.category}`,
      ...(post.summary ? ['', `> ${post.summary}`] : []),
      '',
      post.content,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(fullMarkdown);
      setCopiedMd(true);
      if (mdTimerRef.current !== null) window.clearTimeout(mdTimerRef.current);
      mdTimerRef.current = window.setTimeout(() => setCopiedMd(false), 2000);
    } catch {
      /* Clipboard access may be blocked in restricted contexts */
    }
  }, [post]);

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

  const showLeadSummary =
    Boolean(post.summary) &&
    !post.content.trimStart().toLowerCase().startsWith(post.summary.trim().slice(0, 32).toLowerCase());

  return (
    <article className="mx-auto w-full max-w-[1080px] px-5 pt-10 pb-20 md:px-8 md:pt-14 md:pb-28">
      {/* Supabase-style top header */}
      <header className="flex flex-col items-start">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-1.5 text-[13px] text-[var(--text-secondary)]"
        >
          <Link
            href="/blog"
            className="text-[var(--text-secondary)] no-underline transition-colors hover:text-[var(--text)]"
          >
            Blog
          </Link>
          <span aria-hidden="true" className="text-[var(--text-dim)]">
            /
          </span>
          <Link
            href={`/blog?category=${encodeURIComponent(post.category)}`}
            className="text-[var(--text-secondary)] no-underline transition-colors hover:text-[var(--text)]"
          >
            {post.category}
          </Link>
        </nav>

        <h1 className="m-0 mt-3 max-w-[26ch] font-display text-[clamp(1.85rem,3.6vw,2.75rem)] font-medium leading-[1.15] tracking-[-0.032em] text-[var(--text)]">
          {post.title}
        </h1>

        <div className="mt-4 flex flex-wrap items-center gap-2 text-[13px] text-[var(--text-secondary)]">
          <time dateTime={post.date}>{formatSupabaseDate(post.date, post.formattedDate)}</time>
          <span aria-hidden="true" className="text-[var(--text-dim)]">
            ·
          </span>
          <span>{formatMinuteRead(post.readTime)}</span>
        </div>

        {/* Author chip */}
        <div className="mt-5 flex flex-wrap items-center gap-6">
          <Link
            href="/#about"
            className="group inline-flex items-center gap-2.5 no-underline"
          >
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
                Full-Stack Engineer
              </span>
            </span>
          </Link>
        </div>
      </header>

      {/* Main 2-column grid: Article left, Sticky TOC & AI tools right */}
      <div className="mt-8 grid grid-cols-1 items-start gap-12 lg:mt-10 lg:grid-cols-[minmax(0,1fr)_224px] xl:gap-16">
        {/* Left column: Cover + Lead + Prose + Next/Prev */}
        <div className="flex min-w-0 flex-col gap-8">
          {post.coverImage && (
            <figure className="m-0">
              <div className="relative aspect-[16/9] w-full overflow-hidden rounded-[8px] border border-[var(--border)] bg-[var(--bg-elevated)]">
                <Image
                  src={post.coverImage}
                  alt={post.title}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 760px"
                  className="object-cover"
                />
              </div>
            </figure>
          )}

          {showLeadSummary && (
            <p className="m-0 text-[16px] leading-[1.76] text-[var(--text)]/88">
              {post.summary}
            </p>
          )}

          <MarkdownArticle content={post.content} />

          {/* Supabase-style bottom "Continue reading" cards */}
          {(next || prev) && (
            <nav
              aria-label="Continue reading"
              className="mt-6 flex flex-col gap-3 border-t border-[var(--border)] pt-8"
            >
              <span className="font-mono text-[10.5px] font-medium tracking-[0.08em] uppercase text-[var(--text-dim)]">
                Continue reading
              </span>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {prev && (
                  <Link
                    href={`/blog/${prev.slug}`}
                    className="group flex items-center gap-3.5 rounded-[8px] border border-[var(--border)] bg-[var(--bg-elevated)]/45 p-3 no-underline transition-colors hover:border-[var(--border-hover)] hover:bg-[var(--bg-elevated)]"
                  >
                    {prev.coverImage && (
                      <div className="relative aspect-[16/9] w-20 shrink-0 overflow-hidden rounded-[5px] border border-[var(--border)] bg-[var(--bg-surface)]">
                        <Image
                          src={prev.coverImage}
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
                        Previous · {prev.category}
                      </span>
                      <span className="line-clamp-2 text-[13.5px] leading-snug font-medium text-[var(--text)]">
                        {prev.title}
                      </span>
                    </div>
                  </Link>
                )}

                {next && (
                  <Link
                    href={`/blog/${next.slug}`}
                    className={`group flex items-center gap-3.5 rounded-[8px] border border-[var(--border)] bg-[var(--bg-elevated)]/45 p-3 no-underline transition-colors hover:border-[var(--border-hover)] hover:bg-[var(--bg-elevated)] ${
                      !prev ? 'sm:col-span-2' : ''
                    }`}
                  >
                    {next.coverImage && (
                      <div className="relative aspect-[16/9] w-20 shrink-0 overflow-hidden rounded-[5px] border border-[var(--border)] bg-[var(--bg-surface)]">
                        <Image
                          src={next.coverImage}
                          alt=""
                          fill
                          sizes="80px"
                          className="object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                        />
                      </div>
                    )}
                    <div className="flex min-w-0 flex-1 flex-col gap-1">
                      <span className="inline-flex items-center gap-1 font-mono text-[10.5px] text-[var(--text-dim)]">
                        Next · {next.category}
                        <ArrowRight size={11} aria-hidden="true" />
                      </span>
                      <span className="line-clamp-2 text-[13.5px] leading-snug font-medium text-[var(--text)]">
                        {next.title}
                      </span>
                    </div>
                  </Link>
                )}
              </div>
            </nav>
          )}
        </div>

        {/* Right sticky rail: Tags, ON THIS PAGE, AI TOOLS, Share */}
        <aside
          aria-label="Article tools and outline"
          className="flex flex-col gap-7 border-t border-[var(--border)] pt-7 lg:sticky lg:top-12 lg:border-t-0 lg:pt-0"
        >
          {/* Tags */}
          {post.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {post.tags.map((tag) => (
                <Link
                  key={tag}
                  href={`/blog?tag=${encodeURIComponent(tag)}`}
                  className="rounded-full border border-[var(--border)] bg-[var(--bg-elevated)]/60 px-2.5 py-0.5 font-mono text-[10.5px] tracking-[0.01em] text-[var(--text-secondary)] no-underline transition-colors hover:border-[var(--border-hover)] hover:text-[var(--text)]"
                >
                  {tag}
                </Link>
              ))}
            </div>
          )}

          {/* ON THIS PAGE */}
          {tocHeadings.length > 0 && (
            <div className="flex flex-col gap-2.5">
              <p className="m-0 font-mono text-[10.5px] font-medium tracking-[0.08em] uppercase text-[var(--text-dim)]">
                On this page
              </p>
              <nav aria-label="On this page">
                <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
                  {tocHeadings.map((heading) => {
                    const isActive = activeId === heading.id;
                    return (
                      <li key={heading.id} className={heading.level === 3 ? 'pl-3' : ''}>
                        <a
                          href={`#${heading.id}`}
                          onClick={(event) => {
                            event.preventDefault();
                            handleJump(heading.id);
                          }}
                          aria-current={isActive ? 'location' : undefined}
                          className={`block text-[12.5px] leading-[1.45] no-underline transition-colors duration-150 ${
                            isActive
                              ? 'font-medium text-[var(--text)]'
                              : 'text-[var(--text-secondary)] hover:text-[var(--text)]'
                          }`}
                        >
                          {heading.text}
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

          {/* Share icons */}
          <div className="flex items-center gap-1.5 pt-0.5 text-[var(--text-dim)]">
            <a
              href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(post.title)}&url=${encodeURIComponent(canonicalUrl)}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Share on X"
              title="Share on X"
              className="inline-flex size-8 items-center justify-center rounded-[6px] text-[var(--text-dim)] transition-colors hover:bg-[var(--glass-hover)] hover:text-[var(--text)]"
            >
              <XGlyph />
            </a>
            <a
              href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(canonicalUrl)}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Share on LinkedIn"
              title="Share on LinkedIn"
              className="inline-flex size-8 items-center justify-center rounded-[6px] text-[var(--text-dim)] transition-colors hover:bg-[var(--glass-hover)] hover:text-[var(--text)]"
            >
              <LinkedInGlyph />
            </a>
            <button
              type="button"
              onClick={handleCopyLink}
              aria-label="Copy article link"
              title={copiedUrl ? 'Copied link' : 'Copy link'}
              className="inline-flex size-8 cursor-pointer items-center justify-center rounded-[6px] bg-transparent p-0 text-[var(--text-dim)] transition-colors hover:bg-[var(--glass-hover)] hover:text-[var(--text)]"
            >
              {copiedUrl ? (
                <Check size={14} className="text-[var(--accent-success)]" />
              ) : (
                <Link2 size={14} />
              )}
            </button>
          </div>
        </aside>
      </div>
    </article>
  );
}
