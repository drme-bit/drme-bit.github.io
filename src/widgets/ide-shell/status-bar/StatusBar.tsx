'use client';

import { Moon, Sun } from 'lucide-react';
import { profile } from '@/entities/profile';
import { THEMES, useTheme } from '@/app/providers/ThemeProvider';
import { useWorkspace } from '@/app/providers/WorkspaceProvider';
import { LogoMark } from '@/shared/ui/LogoMark/LogoMark';
import { BurnIcon } from '@/widgets/assistant/BurnIcon';
import { scrollToTarget } from '@/widgets/smooth-scrolling/lenisStore';
import { useEnvironment } from './useEnvironment';
import { useIdeContext } from './useIdeContext';

/** Docked IDE bottom status bar — Zed/Linear-inspired 3-zone layout with integrated reading progress. */
export function StatusBar() {
  const { section, progress } = useIdeContext();
  const { time } = useEnvironment();
  const { theme, setTheme } = useTheme();
  const { open, panel, openPanel, setOpen } = useWorkspace();

  const assistantOpen = open && panel === 'assistant';
  const navOpen = open && panel === 'navigation';
  const isLight = theme === 'light';
  const themeLabel = THEMES.find((t) => t.id === theme)?.label ?? theme;

  const togglePanel = (target: 'navigation' | 'assistant') => {
    if (open && panel === target) setOpen(false);
    else openPanel(target);
  };

  const toggleTheme = () => {
    setTheme(isLight ? 'dark' : 'light');
  };

  return (
    <div
      data-status-bar=""
      role="status"
      aria-label="Workspace status bar"
      aria-live="off"
      className="grid grid-cols-[minmax(0,1fr)_auto] items-center bg-[var(--bg)] px-2.5 text-[11px] leading-none text-[var(--text-secondary)] select-none sm:px-3 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]"
    >
      {/* Left zone: workspace breadcrumb + availability */}
      <div className="flex min-w-0 items-center gap-2">
        <button
          type="button"
          data-status-field="section"
          onClick={() => togglePanel('navigation')}
          aria-expanded={navOpen}
          aria-label={`Current section: ${section}. Open navigation`}
          title="Navigation · ⌘⇧1"
          className={`inline-flex h-7 min-w-0 cursor-pointer items-center gap-1.5 rounded-[4px] px-1.5 transition-colors hover:bg-[var(--glass-hover)] hover:text-[var(--text)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--geist-focus)] ${
            navOpen ? 'bg-[var(--glass-hover)] text-[var(--text)]' : ''
          }`}
        >
          <LogoMark aria-hidden="true" className="size-3.5 shrink-0 text-[var(--text)]" />
          <span className="font-mono text-[10.5px] text-[var(--text-dim)] max-[479px]:hidden">
            {profile.brandName}
          </span>
          <span className="font-mono text-[10px] text-[var(--text-ghost)] max-[479px]:hidden">
            /
          </span>
          <span className="truncate font-medium text-[var(--text)]">{section}</span>
        </button>

        <button
          type="button"
          onClick={() => scrollToTarget('#contact')}
          title="Open to interesting projects — jump to contact"
          className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-[4px] px-1.5 text-[var(--text-dim)] transition-colors hover:bg-[var(--glass-hover)] hover:text-[var(--text)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--geist-focus)] max-[639px]:hidden"
        >
          <span className="size-1.5 shrink-0 rounded-full bg-[var(--accent-success)]" />
          <span>Available</span>
        </button>
      </div>

      {/* Center zone: subtle IDE scroll meter (desktop only) */}
      <div
        data-status-field="progress"
        role="progressbar"
        aria-label="Page scroll progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progress}
        className="hidden items-center justify-center gap-2 md:flex"
      >
        <span className="h-[3px] w-12 overflow-hidden rounded-full bg-[var(--border)]">
          <span
            className="block h-full rounded-full bg-[var(--text-dim)] transition-[width] duration-150 ease-out"
            style={{ width: `${progress}%` }}
          />
        </span>
        <span className="w-7 font-mono text-[10px] tabular-nums text-[var(--text-dim)]">
          {progress}%
        </span>
      </div>

      {/* Right zone: Ask AI pill, theme toggle, local clock */}
      <div className="flex shrink-0 items-center justify-end gap-2">
        <button
          type="button"
          onClick={() => togglePanel('assistant')}
          aria-expanded={assistantOpen}
          aria-label="Toggle AI assistant"
          title="Assistant · ⌘⇧2"
          className={`inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-[4px] border px-2 transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--geist-focus)] ${
            assistantOpen
              ? 'border-[var(--text)] bg-[var(--text)] text-[var(--bg)]'
              : 'border-[var(--border)] bg-[var(--bg)] text-[var(--text)] hover:border-[var(--border-hover)] hover:bg-[var(--glass-hover)]'
          }`}
        >
          <BurnIcon size={10.5} className="shrink-0" />
          <span className="font-medium">Ask AI</span>
          <kbd
            className={`font-mono text-[9.5px] max-[639px]:hidden ${
              assistantOpen ? 'text-[var(--bg)]/70' : 'text-[var(--text-dim)]'
            }`}
          >
            ⌘⇧2
          </kbd>
        </button>

        <span aria-hidden="true" className="h-3 w-px bg-[var(--border)] max-[479px]:hidden" />

        <button
          type="button"
          onClick={toggleTheme}
          aria-label={`Switch to ${isLight ? 'dark' : 'light'} theme`}
          title={`Theme: ${themeLabel} — click to toggle light/dark`}
          className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-[4px] px-1.5 text-[var(--text-dim)] transition-colors hover:bg-[var(--glass-hover)] hover:text-[var(--text)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--geist-focus)]"
        >
          {isLight ? <Moon size={11} /> : <Sun size={11} />}
          <span className="max-[767px]:hidden">{themeLabel}</span>
        </button>

        <span
          data-status-field="time"
          className="inline-flex h-7 shrink-0 items-center gap-1.5 px-1 font-mono text-[10.5px] whitespace-nowrap text-[var(--text-dim)] max-[479px]:hidden"
        >
          <span>{profile.city}</span>
          <span className="tabular-nums text-[var(--text-secondary)]">{time}</span>
        </span>
      </div>
    </div>
  );
}

export default StatusBar;
