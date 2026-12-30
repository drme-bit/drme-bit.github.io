'use client';

import type { ReactNode } from 'react';
import { cn } from '@/shared/lib/cn';

/*  Dark scrim over photography so cards keep rich contrast in both light and dark themes.  */
const SCRIM =
  'bg-[linear-gradient(to_top,rgba(10,10,12,0.9)_0%,rgba(10,10,12,0.68)_36%,rgba(10,10,12,0.22)_68%,rgba(10,10,12,0.06)_100%)]';

export interface BentoCardProps {
  eyebrow: ReactNode;
  title: string;
  description: string;
  /** Longer text revealed on hover. */
  detail?: string;
  graphic?: ReactNode;
  /** Text alternative for the graphic (the graphic itself stays aria-hidden). */
  graphicLabel?: string;
  className?: string;
  emphasis?: boolean;
}

export function BentoCard({
  eyebrow,
  title,
  description,
  detail,
  graphic,
  graphicLabel,
  className,
  emphasis = false,
}: BentoCardProps) {
  return (
    <article
      className={cn(
        'group relative isolate flex min-h-[240px] flex-col justify-end overflow-hidden rounded-[8px] border border-[var(--border)] bg-[#0f1013]',
        'transition-colors duration-300 hover:border-[var(--border-hover)]',
        className,
      )}
    >
      <div aria-hidden="true" className="absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute inset-0 transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]">
          {graphic}
        </div>
        <div className={cn('absolute inset-0', SCRIM)} />
        {detail && (
          <div className="absolute inset-0 bg-[rgba(10,10,12,0.48)] opacity-0 transition-opacity duration-300 lg:group-hover:opacity-100" />
        )}
      </div>

      {graphicLabel && <p className="sr-only">{graphicLabel}</p>}

      <div className="relative p-5 sm:p-6 lg:absolute lg:inset-x-0 lg:bottom-0">
        <p className="m-0 flex items-center gap-1.5 text-[11.5px] font-medium text-white/70">
          {eyebrow}
        </p>
        <h4
          className={cn(
            'm-0 mt-1.5 font-display font-medium leading-[1.18] tracking-[var(--tracking-tight)] text-white',
            emphasis ? 'text-[clamp(1.3rem,2.1vw,1.75rem)]' : 'text-[1.06rem]',
          )}
        >
          {title}
        </h4>
        <p
          className={cn(
            'm-0 mt-1.5 max-w-[46ch] leading-[1.58] text-white/78',
            emphasis ? 'text-[0.88rem]' : 'text-[0.8rem]',
          )}
        >
          {description}
        </p>

        {detail && (
          <div className="grid grid-rows-[1fr] transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] lg:grid-rows-[0fr] lg:opacity-0 lg:group-hover:grid-rows-[1fr] lg:group-hover:opacity-100">
            <div className="min-h-0 overflow-hidden">
              <p
                className={cn(
                  'm-0 max-w-[54ch] pt-3 leading-[1.6] text-white/90',
                  emphasis ? 'text-[0.85rem]' : 'text-[0.78rem]',
                )}
              >
                {detail}
              </p>
            </div>
          </div>
        )}
      </div>
    </article>
  );
}
