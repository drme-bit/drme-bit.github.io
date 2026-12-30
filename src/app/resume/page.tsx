import type { Metadata } from 'next';
import Link from 'next/link';
import { ExternalLink } from 'lucide-react';
import { FiArrowLeft, FiDownload } from '@/shared/ui/Icon';
import { RESUME_FILE, resume, profile } from '@/entities/profile';

export const metadata: Metadata = {
  title: 'Résumé — Dr.ME',
  description: `Résumé of ${profile.name} — full-stack developer. View online or download as PDF.`,
};

export default function ResumePage() {
  return (
    <main className="relative z-10 mx-auto flex min-h-screen w-full max-w-[1024px] flex-col gap-7 px-5 pt-12 pb-24 md:px-8 md:pt-20">
      <Link
        href="/#about"
        className="inline-flex min-h-8 w-fit items-center gap-1.5 text-[13px] text-[var(--text-dim)] no-underline transition-colors hover:text-[var(--text)]"
      >
        <FiArrowLeft size={14} aria-hidden="true" />
        <span>Back to portfolio</span>
      </Link>

      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border)] pb-7">
        <div className="flex min-w-0 flex-col gap-2">
          <p className="m-0 font-mono text-[11.5px] tracking-[0.14em] uppercase text-[var(--text-dim)]">
            Résumé
          </p>
          <div className="flex items-end gap-3">
            <h1 className="m-0 font-display text-[clamp(2rem,5vw,3.25rem)] font-semibold leading-[1.02] tracking-[-0.045em] text-[var(--text)]">
              <span className="relative inline-block">
                {profile.name}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 240 16"
                  fill="none"
                  preserveAspectRatio="none"
                  className="pointer-events-none absolute -bottom-1.5 left-0 h-[10px] w-full text-[var(--text)] opacity-60"
                >
                  <path
                    d="M3 10 C 64 3, 168 3, 237 9 M 24 14 C 92 10, 174 10, 218 13"
                    stroke="currentColor"
                    strokeWidth="2.1"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </h1>
            <svg
              aria-hidden="true"
              viewBox="0 0 34 34"
              fill="none"
              className="pointer-events-none mb-1 hidden h-7 w-7 shrink-0 text-[var(--text-dim)] sm:block"
            >
              <path
                d="M9 5 H21 L26 10 V29 H9 Z M20 5 V11 H26 M13 16 H22 M13 21 H20"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <p className="m-0 mt-1 text-[14.5px] text-[var(--text-secondary)]">
            {resume.headline} · {resume.location}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <a
            href={RESUME_FILE}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-9 items-center gap-1.5 rounded-[6px] border border-[var(--border)] bg-[var(--bg-elevated)]/60 px-3.5 py-2 text-[13px] font-medium text-[var(--text-secondary)] no-underline transition-colors hover:border-[var(--border-hover)] hover:text-[var(--text)] md:hidden"
          >
            <span>Open PDF</span>
            <ExternalLink size={13.5} aria-hidden="true" />
          </a>
          <a
            href={RESUME_FILE}
            download
            className="inline-flex min-h-9 items-center gap-2 rounded-[6px] bg-[var(--text)] px-4 py-2 text-[13px] font-medium text-[var(--bg)] no-underline transition-opacity hover:opacity-85"
          >
            <FiDownload size={14} aria-hidden="true" />
            <span>Download PDF</span>
          </a>
        </div>
      </header>

      {/* Mobile structured résumé summary (avoids broken native mobile PDF <object> compositing) */}
      <section aria-label="Résumé summary" className="flex flex-col gap-6 md:hidden">
        <div className="rounded-[8px] border border-[var(--border)] bg-[var(--bg-elevated)]/55 p-4">
          <p className="m-0 font-mono text-[10.5px] tracking-[0.08em] uppercase text-[var(--text-dim)]">
            Summary
          </p>
          <p className="m-0 mt-2 text-[14px] leading-[1.68] text-[var(--text-secondary)]">
            {resume.summary}
          </p>
        </div>

        <div className="flex flex-col gap-3 rounded-[8px] border border-[var(--border)] bg-[var(--bg-elevated)]/55 p-4">
          <p className="m-0 font-mono text-[10.5px] tracking-[0.08em] uppercase text-[var(--text-dim)]">
            Core stack
          </p>
          <div className="flex flex-col gap-3">
            {resume.skills.map((group) => (
              <div key={group.label} className="flex flex-col gap-1.5">
                <span className="text-[12px] font-medium text-[var(--text)]">{group.label}</span>
                <div className="flex flex-wrap gap-1.5">
                  {group.skills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-full border border-[var(--border)] bg-[var(--bg)]/70 px-2.5 py-0.5 font-mono text-[10.5px] text-[var(--text-secondary)]"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {resume.timeline.length > 0 && (
          <div className="flex flex-col gap-3.5 rounded-[8px] border border-[var(--border)] bg-[var(--bg-elevated)]/55 p-4">
            <p className="m-0 font-mono text-[10.5px] tracking-[0.08em] uppercase text-[var(--text-dim)]">
              Experience &amp; education
            </p>
            <div className="flex flex-col divide-y divide-[var(--border)]">
              {resume.timeline.map((item) => (
                <div
                  key={`${item.period}-${item.title}`}
                  className="flex flex-col gap-1 py-3 first:pt-0 last:pb-0"
                >
                  <span className="font-mono text-[11px] text-[var(--text-dim)]">
                    {item.period}
                  </span>
                  <span className="text-[13.5px] font-medium text-[var(--text)]">
                    {item.title}
                  </span>
                  <span className="text-[12px] text-[var(--text-dim)]">{item.org}</span>
                  <p className="m-0 mt-1 text-[13px] leading-[1.6] text-[var(--text-secondary)]">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Desktop inline PDF preview */}
      <div className="relative isolate hidden rounded-[8px] border border-[var(--border)] bg-[var(--bg-elevated)]/65 p-2 md:block">
        <svg
          aria-hidden="true"
          viewBox="0 0 18 18"
          fill="none"
          className="pointer-events-none absolute -top-1.5 -left-1.5 h-4 w-4 text-[var(--text-dim)] opacity-70"
        >
          <path
            d="M2.5 14 C 2.3 9, 2.5 5, 3 2.8 C 6 2.5, 10 2.3, 14.5 2.6"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
        </svg>
        <svg
          aria-hidden="true"
          viewBox="0 0 18 18"
          fill="none"
          className="pointer-events-none absolute -right-1.5 -bottom-1.5 h-4 w-4 text-[var(--text-dim)] opacity-70"
        >
          <path
            d="M15.5 4 C 15.7 9, 15.5 13, 15 15.2 C 12 15.5, 8 15.7, 3.5 15.4"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
        </svg>

        <div className="overflow-hidden rounded-[6px] border border-[var(--border)] bg-[var(--bg)]">
          <iframe
            src={RESUME_FILE}
            title={`${profile.name} résumé (PDF)`}
            className="block h-[75vh] w-full border-0"
          />
        </div>
      </div>

      <p className="m-0 font-mono text-[11.5px] text-[var(--text-dim)]">
        {RESUME_FILE.split('/').pop()} ·{' '}
        <a
          href={RESUME_FILE}
          download
          className="underline underline-offset-4 hover:text-[var(--text)]"
        >
          direct link
        </a>
      </p>
    </main>
  );
}
