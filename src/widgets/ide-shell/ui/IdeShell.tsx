'use client';

import { useEffect, type CSSProperties, type ReactNode } from 'react';
import { useWorkspace } from '@/app/providers/WorkspaceProvider';
import { workspaceReservedRight } from '../model/layout';
import { SidebarDock } from '../sidebar';
import { StatusBar } from '../status-bar';
import { MainWindow } from './MainWindow';
import { WorkspaceFrame } from './WorkspaceFrame';
import styles from './IdeShell.module.scss';

/** Composition root: frame, page window, right dock and the flat status strip. */
export function IdeShell({ children }: { children: ReactNode }) {
  const { open, panelWidth } = useWorkspace();
  const reservedRight = workspaceReservedRight(open, panelWidth);

  useEffect(() => {
    if (
      !window.matchMedia('(min-width: 1280px)').matches ||
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    window.dispatchEvent(new Event('resize'));
  }, [open]);

  return (
    <div
      data-workspace-root
      data-workspace-open={open}
      className={`${styles.root} relative min-h-dvh min-w-0 bg-[var(--bg)]`}
      style={{ '--workspace-reserved-right': `${reservedRight}px` } as CSSProperties}
    >
      <WorkspaceFrame />
      <MainWindow>{children}</MainWindow>
      <SidebarDock />
      <StatusBar />
    </div>
  );
}
