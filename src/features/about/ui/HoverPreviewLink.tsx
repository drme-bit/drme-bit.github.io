'use client';

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { AnimatePresence, motion, useMotionValue, useSpring } from 'motion/react';
import useReducedMotion from '@/shared/hooks/useReducedMotion';

const CARD_WIDTH = 280;
const CARD_EST_HEIGHT = 248;
const VIEWPORT_MARGIN = 16;
const TRIGGER_GAP = 10;
const OPEN_DELAY_MS = 85;
const WARM_HANDOFF_MS = 450;

let lastPreviewClosedAt = 0;

interface AnchorLayout {
  left: number;
  top: number;
  placement: 'top' | 'bottom';
  originX: number;
}

const subscribeFinePointer = (onStoreChange: () => void) => {
  const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
  mq.addEventListener('change', onStoreChange);
  return () => mq.removeEventListener('change', onStoreChange);
};
const getFinePointer = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches;
const getServerFinePointer = () => false;

function computeAnchor(el: HTMLElement): AnchorLayout {
  const rect = el.getBoundingClientRect();
  const centerX = rect.left + rect.width / 2;
  const maxLeft = Math.max(VIEWPORT_MARGIN, window.innerWidth - CARD_WIDTH - VIEWPORT_MARGIN);
  const left = Math.min(maxLeft, Math.max(VIEWPORT_MARGIN, Math.round(centerX - CARD_WIDTH / 2)));
  const placement: 'top' | 'bottom' =
    rect.top >= CARD_EST_HEIGHT + VIEWPORT_MARGIN ? 'top' : 'bottom';
  const top = Math.round(placement === 'top' ? rect.top - TRIGGER_GAP : rect.bottom + TRIGGER_GAP);
  const originX = Math.min(CARD_WIDTH - 20, Math.max(20, Math.round(centerX - left)));

  return { left, top, placement, originX };
}

export interface HoverPreviewLinkProps {
  href: string;
  preview: string;
  title?: string;
  caption: string;
  desc: string;
  children: ReactNode;
}

export function HoverPreviewLink({
  href,
  preview,
  title,
  caption,
  desc,
  children,
}: HoverPreviewLinkProps) {
  const tooltipId = useId();
  const finePointer = useSyncExternalStore(
    subscribeFinePointer,
    getFinePointer,
    getServerFinePointer,
  );
  const reducedMotion = useReducedMotion();

  const triggerRef = useRef<HTMLAnchorElement | null>(null);
  const openTimerRef = useRef<number | null>(null);
  const [open, setOpen] = useState(false);
  const [anchor, setAnchor] = useState<AnchorLayout | null>(null);

  // Subtle magnetic drift (±10px X, ±4px Y) around the anchored card — never flies from (0, 0).
  const driftX = useMotionValue(0);
  const driftY = useMotionValue(0);
  const springX = useSpring(driftX, { stiffness: 320, damping: 28, mass: 0.4 });
  const springY = useSpring(driftY, { stiffness: 320, damping: 28, mass: 0.4 });

  const clearOpenTimer = useCallback(() => {
    if (openTimerRef.current !== null) {
      window.clearTimeout(openTimerRef.current);
      openTimerRef.current = null;
    }
  }, []);

  const openCard = useCallback(
    (el: HTMLAnchorElement, immediate = false) => {
      clearOpenTimer();
      const nextAnchor = computeAnchor(el);
      driftX.jump(0);
      driftY.jump(0);

      const isWarm = Date.now() - lastPreviewClosedAt < WARM_HANDOFF_MS;
      if (immediate || isWarm) {
        setAnchor(nextAnchor);
        setOpen(true);
        return;
      }

      openTimerRef.current = window.setTimeout(() => {
        openTimerRef.current = null;
        if (triggerRef.current) {
          setAnchor(computeAnchor(triggerRef.current));
          setOpen(true);
        }
      }, OPEN_DELAY_MS);
    },
    [clearOpenTimer, driftX, driftY],
  );

  const closeCard = useCallback(() => {
    clearOpenTimer();
    setOpen((wasOpen) => {
      if (wasOpen) lastPreviewClosedAt = Date.now();
      return false;
    });
  }, [clearOpenTimer]);

  const handleMouseMove = useCallback(
    (event: MouseEvent<HTMLAnchorElement>) => {
      if (reducedMotion) return;
      const rect = event.currentTarget.getBoundingClientRect();
      const normX = rect.width > 0 ? (event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2) : 0;
      const normY = rect.height > 0 ? (event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2) : 0;
      driftX.set(Math.max(-10, Math.min(10, normX * 8)));
      driftY.set(Math.max(-4, Math.min(4, normY * 3)));
    },
    [driftX, driftY, reducedMotion],
  );

  useEffect(() => {
    if (!open) return;
    const syncPosition = () => {
      if (triggerRef.current) setAnchor(computeAnchor(triggerRef.current));
    };
    window.addEventListener('scroll', syncPosition, { passive: true, capture: true });
    window.addEventListener('resize', syncPosition, { passive: true });
    return () => {
      window.removeEventListener('scroll', syncPosition, true);
      window.removeEventListener('resize', syncPosition);
    };
  }, [open]);

  useEffect(() => () => clearOpenTimer(), [clearOpenTimer]);

  const isExternal = /^https?:\/\//.test(href);
  const routeBadge = isExternal ? href.replace(/^https?:\/\/(www\.)?/, '').split('/')[0] : href;
  const linkClassName =
    'group/preview inline-flex items-baseline gap-0.5 font-medium text-[var(--text)] underline decoration-[color-mix(in_srgb,var(--text)_28%,transparent)] decoration-dotted decoration-[1.5px] underline-offset-[3.5px] transition-[color,text-decoration-color,transform] duration-150 ease-out hover:decoration-[var(--accent-secondary)] hover:decoration-solid active:scale-[0.98] focus-visible:rounded-[4px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-secondary)]';

  const linkHandlers = {
    ref: triggerRef,
    'aria-describedby': open && finePointer ? tooltipId : undefined,
    className: linkClassName,
    onMouseEnter: (event: MouseEvent<HTMLAnchorElement>) => openCard(event.currentTarget),
    onMouseLeave: closeCard,
    onMouseMove: handleMouseMove,
    onFocus: (event: { currentTarget: HTMLAnchorElement }) => openCard(event.currentTarget, true),
    onBlur: closeCard,
    onClick: closeCard,
  };

  const triggerContent = (
    <>
      <span>{children}</span>
      <ArrowUpRight
        size={11}
        strokeWidth={2}
        aria-hidden="true"
        className="mb-[1px] shrink-0 self-center text-[var(--text-dim)] transition-[transform,color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover/preview:translate-x-[1.5px] group-hover/preview:-translate-y-[1.5px] group-hover/preview:text-[var(--accent-secondary)]"
      />
    </>
  );

  return (
    <>
      {isExternal ? (
        <a href={href} target="_blank" rel="noopener noreferrer" {...linkHandlers}>
          {triggerContent}
        </a>
      ) : (
        <Link href={href} {...linkHandlers}>
          {triggerContent}
        </Link>
      )}

      {finePointer &&
        typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {open && anchor && (
              <div
                className="pointer-events-none fixed z-[90]"
                style={{
                  left: anchor.left,
                  top: anchor.top,
                  width: CARD_WIDTH,
                  transform: anchor.placement === 'top' ? 'translateY(-100%)' : undefined,
                }}
              >
                <motion.div
                  id={tooltipId}
                  role="tooltip"
                  initial={
                    reducedMotion
                      ? { opacity: 0 }
                      : {
                          opacity: 0,
                          scale: 0.96,
                          y: anchor.placement === 'top' ? 6 : -6,
                        }
                  }
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={
                    reducedMotion
                      ? { opacity: 0, transition: { duration: 0.1 } }
                      : {
                          opacity: 0,
                          scale: 0.97,
                          y: anchor.placement === 'top' ? 4 : -4,
                          transition: { duration: 0.115, ease: [0.23, 1, 0.32, 1] },
                        }
                  }
                  transition={{ duration: 0.165, ease: [0.23, 1, 0.32, 1] }}
                  style={{
                    x: reducedMotion ? 0 : springX,
                    y: reducedMotion ? 0 : springY,
                    transformOrigin:
                      anchor.placement === 'top'
                        ? `${anchor.originX}px 100%`
                        : `${anchor.originX}px 0%`,
                  }}
                  className="overflow-hidden rounded-[8px] border border-[var(--border-hover)] bg-[var(--bg-elevated)] shadow-[0_18px_42px_-12px_rgba(0,0,0,0.48),0_2px_8px_rgba(0,0,0,0.2)]"
                >
                  {/* IDE chrome strip */}
                  <div className="flex items-center justify-between gap-2 border-b border-[var(--border)] bg-[var(--bg)]/60 px-2.5 py-1.5">
                    <span className="truncate font-mono text-[10px] tracking-[-0.01em] text-[var(--text-secondary)]">
                      {caption}
                    </span>
                    <span className="inline-flex shrink-0 items-center gap-0.5 font-mono text-[9.5px] text-[var(--text-dim)]">
                      {routeBadge}
                      <ArrowUpRight size={10} aria-hidden="true" />
                    </span>
                  </div>

                  {/* Framed 16:9 preview */}
                  <div className="px-2 pt-2">
                    <div className="relative aspect-[16/9] overflow-hidden rounded-[5px] border border-[var(--border)] bg-[var(--bg-surface)]">
                      <Image
                        src={preview}
                        alt=""
                        fill
                        sizes="264px"
                        className="object-cover"
                      />
                    </div>
                  </div>

                  {/* Editorial copy */}
                  <div className="px-2.5 pt-2 pb-2.5">
                    <p className="m-0 truncate text-[12.5px] leading-snug font-semibold tracking-[-0.015em] text-[var(--text)]">
                      {title ?? children}
                    </p>
                    <p className="m-0 mt-0.5 line-clamp-2 text-[11.5px] leading-[1.45] text-[var(--text-secondary)]">
                      {desc}
                    </p>
                  </div>
                </motion.div>
              </div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </>
  );
}
