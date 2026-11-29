'use client';

import { useRef, type PointerEvent, type RefObject } from 'react';
import { Inbox, ListTree, MessageCircle, PanelRight, Sliders } from 'lucide-react';
import type { SidebarPanel } from '@/app/providers/WorkspaceProvider';
import { Separator } from '@/shared/ui';
import { PortfolioMenu } from '../panels';
import styles from './Sidebar.module.scss';

interface SidebarRailProps {
  open: boolean;
  panel: SidebarPanel;
  unread: number;
  dockRef: RefObject<HTMLButtonElement | null>;
  openPanel: (panel: SidebarPanel) => void;
  setOpen: (open: boolean) => void;
}

interface DragState {
  startX: number;
  startY: number;
  progress: number;
  moved: boolean;
  root: HTMLElement;
  sidebar: HTMLElement | null;
}

const clamp = (value: number) => Math.min(1, Math.max(0, value));

export default function SidebarRail({
  open,
  panel,
  unread,
  dockRef,
  openPanel,
  setOpen,
}: SidebarRailProps) {
  const dragRef = useRef<DragState | null>(null);
  const swipedRef = useRef(false);

  const activate = (next: SidebarPanel) => {
    if (open && panel === next) setOpen(false);
    else openPanel(next);
  };

  const isActive = (next: SidebarPanel) => open && panel === next;

  const applyProgress = (state: DragState, progress: number) => {
    state.root.style.setProperty('--sidebar-shift', `${Math.round(window.innerWidth * progress)}px`);
    state.root.style.setProperty('--panel-progress', progress.toFixed(3));
    state.root.dataset.sidebarDragging = 'true';
    if (state.sidebar) state.sidebar.dataset.dragging = 'true';
  };

  const onPointerDown = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    const root = event.currentTarget.closest<HTMLElement>('[data-workspace-root]');
    if (!root) return;
    swipedRef.current = false;
    dragRef.current = {
      startX: event.clientX,
      startY: event.clientY,
      progress: open ? 1 : 0,
      moved: false,
      root,
      sidebar: root.querySelector<HTMLElement>('#assistant'),
    };
  };

  const onPointerMove = (event: PointerEvent<HTMLElement>) => {
    const state = dragRef.current;
    if (!state) return;

    const deltaX = state.startX - event.clientX;
    const deltaY = event.clientY - state.startY;
    if (!state.moved && Math.abs(deltaX) < 6 && Math.abs(deltaY) < 6) return;
    if (Math.abs(deltaY) > Math.abs(deltaX) * 1.3) return;

    if (!state.moved) {
      state.moved = true;
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    state.progress = clamp(open ? 1 + deltaX / window.innerWidth : deltaX / window.innerWidth);
    applyProgress(state, state.progress);
  };

  const finishDrag = (event: PointerEvent<HTMLElement>) => {
    const state = dragRef.current;
    if (!state) return;
    dragRef.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    if (!state.moved) return;

    swipedRef.current = true;
    const shouldOpen = open ? state.progress > 0.7 : state.progress > 0.3;
    applyProgress(state, shouldOpen ? 1 : 0);
    if (shouldOpen) openPanel('assistant');
    else setOpen(false);

    requestAnimationFrame(() => {
      state.root.style.removeProperty('--sidebar-shift');
      state.root.style.removeProperty('--panel-progress');
      delete state.root.dataset.sidebarDragging;
      if (state.sidebar) delete state.sidebar.dataset.dragging;
    });
  };

  return (
    <aside
      data-sidebar-rail
      className={styles.rail}
      data-open={open}
      aria-label="Workspace dock"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={finishDrag}
      onPointerCancel={finishDrag}
      onLostPointerCapture={finishDrag}
      onClickCapture={(event) => {
        if (!swipedRef.current) return;
        event.preventDefault();
        event.stopPropagation();
        swipedRef.current = false;
      }}
    >
      <button
        type="button"
        data-nav-logo
        className={styles.toolButton}
        data-tooltip="Navigation"
        data-active={isActive('navigation')}
        aria-keyshortcuts="Control Shift 5 Meta Shift 5"
        title="Navigation · ⌘⇧5"
        aria-label="Open navigation"
        aria-expanded={isActive('navigation')}
        aria-controls="assistant"
        aria-current={isActive('navigation') ? 'page' : undefined}
        onClick={() => activate('navigation')}
      >
        <PanelRight size={18} />
      </button>
      <Separator orientation="horizontal" className={styles.railSeparator} />
      <button
        ref={dockRef}
        type="button"
        className={styles.launcher}
        onClick={() => activate('assistant')}
        data-active={isActive('assistant')}
        aria-label="Open the assistant"
        aria-expanded={isActive('assistant')}
        aria-controls="assistant"
        aria-current={isActive('assistant') ? 'page' : undefined}
        aria-keyshortcuts="Control Shift 1 Meta Shift 1"
        data-tooltip="Assistant"
        title="Assistant · ⌘⇧1"
      >
        <MessageCircle size={18} />
      </button>
      <div className={styles.railTools}>
        <button
          type="button"
          className={styles.toolButton}
          data-tooltip="Inbox"
          data-active={isActive('notifications')}
          aria-keyshortcuts="Control Shift 2 Meta Shift 2"
          title="Notifications · ⌘⇧2"
          aria-label={`Notifications${unread ? `, ${unread} unread` : ''}`}
          aria-current={isActive('notifications') ? 'page' : undefined}
          onClick={() => activate('notifications')}
        >
          <Inbox size={18} />
          {unread > 0 && <span className={styles.badge}>{unread}</span>}
        </button>
        <button
          type="button"
          className={styles.toolButton}
          data-tooltip="Explore this page"
          data-active={isActive('explore')}
          aria-keyshortcuts="Control Shift 3 Meta Shift 3"
          title="Explore · ⌘⇧3"
          aria-label="Explore page sections"
          aria-current={isActive('explore') ? 'page' : undefined}
          onClick={() => activate('explore')}
        >
          <ListTree size={18} />
        </button>
        <button
          type="button"
          className={styles.toolButton}
          data-tooltip="Settings"
          data-active={isActive('settings')}
          aria-keyshortcuts="Control Shift 4 Meta Shift 4"
          title="Workspace settings · ⌘⇧4"
          aria-label="Workspace settings"
          aria-current={isActive('settings') ? 'page' : undefined}
          onClick={() => activate('settings')}
        >
          <Sliders size={18} />
        </button>
      </div>
      <div className={styles.railSpacer} aria-hidden="true" />
      <div className={styles.railFooter}>
        <PortfolioMenu />
      </div>
    </aside>
  );
}
