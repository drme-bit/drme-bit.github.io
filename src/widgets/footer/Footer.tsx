'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { TransitionLink } from '@/features/transitions';
import {
  FiGithub,
  FiTwitter,
  FiLinkedin,
  SiDiscord,
  GoHeartFill,
} from '@/shared/ui/Icon';
import { LogoMark } from '@/shared/ui/LogoMark/LogoMark';

import {
  footerNavLinks,
  footerSocialLinks,
  brandName,
  currentYear,
} from './lib/data';
import styles from './Footer.module.scss';

/*  Minimal status-bar footer: wordmark, sitemap, bare icons.  */

const SOCIAL_ICONS: Record<string, typeof FiGithub> = {
  GitHub: FiGithub,
  'Twitter/X': FiTwitter,
  Twitter: FiTwitter,
  LinkedIn: FiLinkedin,
  Discord: SiDiscord,
};

export function Footer() {
  useEffect(() => {
    const footer = document.getElementById('footer');
    const trigger = document.getElementById('footer-reveal-trigger');
    if (!footer || !trigger) return;

    // Phones use a normal in-flow footer; only the desktop footer is revealed
    // progressively as the user nears the bottom of the page.
    const mobile = window.matchMedia('(max-width: 767px)');
    let frame = 0;

    const updateReveal = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (mobile.matches) {
          footer.style.opacity = '';
          footer.style.transform = '';
          return;
        }
        const start = trigger.getBoundingClientRect().top;
        const distance = Math.max(1, footer.getBoundingClientRect().height);
        const progress = Math.max(0, Math.min(1, (window.innerHeight - start) / distance));
        footer.style.opacity = String(progress);
        footer.style.transform = `translateY(${(1 - progress) * 24}px)`;
      });
    };

    const onScroll = () => {
      if (!mobile.matches) updateReveal();
    };

    updateReveal();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', updateReveal);
    mobile.addEventListener('change', updateReveal);

    // Sidebar open/close (and drag-resize) reflow the workspace and move the
    // reveal trigger without scrolling; keep the footer in sync with that.
    const main = document.querySelector('[data-workspace-main]');
    const root = document.querySelector('[data-workspace-root]');
    const observer = main ? new ResizeObserver(updateReveal) : null;
    if (main && observer) observer.observe(main);
    const mutations = root
      ? new MutationObserver(updateReveal)
      : null;
    if (root && mutations) {
      mutations.observe(root, {
        attributes: true,
        attributeFilter: ['data-workspace-open', 'style'],
      });
    }

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', updateReveal);
      mobile.removeEventListener('change', updateReveal);
      observer?.disconnect();
      mutations?.disconnect();
    };
  }, []);

  return (
    <footer
      id="footer"
      role="contentinfo"
      data-workspace-footer=""
      className={`${styles.footer} fixed z-0 min-h-[var(--footer-height)] overflow-hidden bg-[var(--bg)] max-[767px]:static max-[767px]:z-auto max-[767px]:min-h-0 max-[767px]:border-t max-[767px]:border-[var(--border)]`}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex select-none items-center justify-center overflow-hidden whitespace-nowrap font-display text-[clamp(9rem,28vw,26rem)] font-semibold leading-none tracking-[-0.105em] text-[var(--text)] opacity-[0.05] max-[767px]:hidden"
      >
        drme
      </span>
      <div className="footer-inner relative z-10 mx-auto flex min-h-[var(--footer-height)] w-full max-w-[1400px] flex-wrap items-end gap-x-6 gap-y-3 px-[4vw] pb-6 pt-28 max-[767px]:min-h-0 max-[767px]:flex-col max-[767px]:items-start max-[767px]:gap-x-4 max-[767px]:gap-y-3 max-[767px]:px-5 max-[767px]:pb-[calc(24px+env(safe-area-inset-bottom))] max-[767px]:pt-6">
        <Link
          href="/"
          aria-label="Back to home"
          className="inline-flex min-h-8 items-center gap-2 font-mono text-[13px] font-semibold tracking-[0.14em] lowercase text-[var(--text)] no-underline transition-opacity hover:opacity-80"
        >
          <LogoMark aria-hidden="true" className="size-4 shrink-0" />
          <span>
            drme<span className="text-accent">_</span>
          </span>
        </Link>

        <span aria-hidden="true" className="h-4 w-px bg-[var(--border)] max-[767px]:hidden" />

        <span className="font-mono text-[11px] tracking-[0.06em] text-[var(--text-dim)]">
          © {currentYear} {brandName}
        </span>

        <span aria-hidden="true" className="h-4 w-px bg-[var(--border)] max-[767px]:hidden" />

        <nav aria-label="Footer" className="flex flex-wrap items-center gap-x-4 gap-y-1">
          {footerNavLinks.map((link) => (
            <TransitionLink
              key={link.label}
              href={link.href}
              className="inline-flex min-h-8 items-center text-[12.5px] text-[var(--text-secondary)] no-underline transition-colors duration-200 hover:text-foreground"
            >
              {link.label}
            </TransitionLink>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-4 max-[767px]:ml-0 max-[767px]:w-full max-[767px]:flex-wrap max-[767px]:gap-y-3">
          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] tracking-[0.04em] text-[var(--text-dim)]">
            Built with <GoHeartFill /> by drme
          </span>

          <span aria-hidden="true" className="h-4 w-px bg-[var(--border)] max-[767px]:hidden" />

          <div className="flex items-center gap-1.5">
            {footerSocialLinks.map((link) => {
              const Icon = SOCIAL_ICONS[link.label] ?? FiGithub;
              return (
                <a
                  key={link.label}
                  href={link.href}
                  target={link.external ? '_blank' : undefined}
                  rel={link.external ? 'noopener noreferrer' : undefined}
                  aria-label={link.label}
                  className="inline-flex size-8 items-center justify-center rounded-[6px] text-[var(--text-dim)] transition-colors duration-200 hover:bg-[var(--glass-hover)] hover:text-foreground"
                >
                  <Icon size={15} aria-hidden="true" />
                </a>
              );
            })}
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
