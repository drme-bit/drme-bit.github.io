'use client';

import { useEffect, type CSSProperties, type ReactNode } from 'react';
import { useWorkspace } from '@/app/providers/WorkspaceProvider';
import { DOCK_RESERVED_WIDTH, PANEL_GUTTER } from '../model/layout';
import { SidebarDock } from '../sidebar';
import { StatusBar } from '../status-bar';
import { MainWindow } from './MainWindow';
import { WorkspaceFrame } from './WorkspaceFrame';


/** Composition root: frame, page window, right dock and the flat status strip. */
export function IdeShell({ children }: { children: ReactNode }) {
  const { open, panelWidth } = useWorkspace();

  useEffect(() => {
    if (
      !window.matchMedia('(min-width: 768px)').matches ||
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
      className="relative min-h-dvh min-w-0 bg-[var(--bg)]"
      style={
        {
          '--panel-width': `${panelWidth}px`,
          '--shell-dock-width': `${DOCK_RESERVED_WIDTH}px`,
          '--shell-panel-gutter': `${PANEL_GUTTER}px`,
        } as CSSProperties
      }
    >
      <WorkspaceFrame />
      <MainWindow>{children}</MainWindow>
      <SidebarDock />
      <StatusBar />
    </div>
  );
}
