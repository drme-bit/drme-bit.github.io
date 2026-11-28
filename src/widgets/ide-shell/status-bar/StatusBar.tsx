'use client';

import type { ComponentType, SVGProps } from 'react';
import {
  BookOpen,
  Briefcase,
  Envelope,
  FileText,
  FiClock,
  FiGitBranch,
  FiGitCommit,
  FiMoon,
  FiSun,
  FolderClosed,
  LuType,
  Message,
  SiNextdotjs,
  SiTypescript,
  User,
} from '@/shared/ui/Icon';
import { useEnvironment } from './useEnvironment';
import { useIdeContext } from './useIdeContext';

type StatusIcon = ComponentType<SVGProps<SVGSVGElement> & { size?: number | string }>;

/** Same glyphs the sidebar uses, so the current section reads at a glance. */
const SECTION_ICONS: Record<string, StatusIcon> = {
  about: User,
  experience: Briefcase,
  projects: FolderClosed,
  blog: BookOpen,
  reviews: Message,
  contact: Envelope,
};
const DefaultSectionIcon = FileText;

interface FieldProps {
  marker: string;
  value: string;
  icon?: StatusIcon;
  label?: string;
  className?: string;
  valueClassName?: string;
  ariaLabel?: string;
}

/** One status cell: icon + muted label + value, all optically centered. */
function Field({
  marker,
  value,
  icon: Icon,
  label,
  className = '',
  valueClassName = '',
  ariaLabel,
}: FieldProps) {
  return (
    <span
      data-status-field={marker}
      aria-label={ariaLabel}
      className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap leading-none ${className}`}
    >
      {Icon && <Icon size={10} aria-hidden="true" className="shrink-0 text-[var(--text-ghost)]" />}
      {label && <span className="text-[var(--text-ghost)]">{label}</span>}
      <span className={`tabular-nums text-[var(--text-secondary)] ${valueClassName}`}>{value}</span>
    </span>
  );
}

/** Section read progress as a filling meter — no numeric noise in the strip. */
function ReadMeter({ value, className = '' }: { value: number; className?: string }) {
  return (
    <span
      data-status-field="progress"
      role="progressbar"
      aria-label="Read progress in the current section"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value}
      className={`flex h-[3px] items-center overflow-hidden rounded-[2px] bg-[var(--border-hover)] ${className}`}
    >
      <span
        className="h-full bg-[var(--text-secondary)] transition-[width] duration-150 ease-out"
        style={{ width: `${value}%` }}
      />
    </span>
  );
}

/** Hairline icon-divider, aligned to the status text cap height. */
function Separator({ className = '' }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`h-2.5 w-px shrink-0 self-center bg-[var(--border)] ${className}`}
    />
  );
}

/** Flat IDE status strip: where you are (left) and your environment (right). */
export function StatusBar() {
  const { sectionId, section, progress, revision, sha } = useIdeContext();
  const { time, themeId, theme, fontSize, next, ts } = useEnvironment();
  const ThemeIcon = themeId === 'light' ? FiSun : FiMoon;
  const SectionIcon = SECTION_ICONS[sectionId] ?? DefaultSectionIcon;

  return (
    <div
      data-status-bar=""
      role="status"
      aria-label="IDE status"
      aria-live="off"
      className="fixed inset-x-0 bottom-0 z-[1000] flex h-[var(--bottom-bar-height)] items-center gap-1.5 bg-[var(--bg)] px-2 pb-[var(--shell-bottom-gutter)] font-mono text-[10px] leading-none text-[var(--text-secondary)] max-[767px]:gap-1.5 sm:gap-2.5 sm:px-3"
    >
      <div className="flex min-w-0 flex-1 items-center gap-1.5 self-center sm:gap-2">
        <span className="relative flex shrink-0 items-center">
          <Field
            marker="section"
            icon={SectionIcon}
            value={section}
            valueClassName="uppercase tracking-[0.1em]"
            ariaLabel={`Section: ${section}`}
          />
          <ReadMeter value={progress} className="absolute inset-x-0 top-full mt-0.5" />
        </span>
      </div>

      <Separator />

      <div className="flex shrink-0 items-center gap-1.5 self-center sm:gap-2">
        <Field marker="next" icon={SiNextdotjs} value={next} className="max-[1119px]:hidden" />
        <Field marker="ts" icon={SiTypescript} value={ts} className="max-[1119px]:hidden" />
        <Separator className="max-[1119px]:hidden" />
        <Field
          marker="theme"
          icon={ThemeIcon}
          value={theme}
          className="max-[639px]:hidden"
        />
        <Field marker="font" icon={LuType} value={fontSize} className="max-[639px]:hidden" />
        <Separator className="max-[639px]:hidden" />
        <Field marker="time" icon={FiClock} label="KYIV" value={time} />
        <Separator className="max-[479px]:hidden" />
        <Field
          marker="revision"
          icon={FiGitBranch}
          value={revision}
          className="max-[479px]:hidden"
        />
        <Field marker="sha" icon={FiGitCommit} value={sha} className="min-[480px]:hidden" />
      </div>
    </div>
  );
}

export default StatusBar;
