'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import {
  Compass,
  History,
  MessageSquarePlus,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { BurnIcon } from '@/widgets/assistant/BurnIcon';
import { Trash } from '@/shared/ui/Icon';
import { useWorkspace } from '@/app/providers/WorkspaceProvider';
import { useNav } from '@/app/providers/NavProvider';
import { scrollToTarget, setScrollLocked } from '@/widgets/smooth-scrolling/lenisStore';
import { AssistantChat } from '@/widgets/assistant/AssistantChat';
import { useAssistant } from '@/widgets/assistant/useAssistant';
import styles from './Sidebar.module.scss';
import { PreferencesPanel } from '../panels';
import SidebarRail from './SidebarRail';
import SidebarNavigation from './SidebarNavigation';

export default function SidebarDock() {
  const { open, setOpen, panel, panelWidth, setPanelWidth, openPanel } = useWorkspace();
  const { active } = useNav();
  const pathname = usePathname();
  const router = useRouter();
  const [readAt, setReadAt] = useState<Record<number, number>>({});
  const [editingId, setEditingId] = useState<number | null>(null);
  const [draft, setDraft] = useState('');
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const {
    messages,
    sending,
    quota,
    model,
    setModel,
    sessions,
    activeSessionId,
    switchSession,
    deleteSession,
    send,
    stop,
    regenerate,
    editMessage,
    clear,
  } = useAssistant();
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const dockRef = useRef<HTMLButtonElement>(null);
  const historyRef = useRef<HTMLDetailsElement>(null);
  const copyTimer = useRef<number | null>(null);

  const assistantVisible = open && panel === 'assistant';
  const completed = messages.filter(
    (message) => message.role === 'assistant' && !message.streaming && !message.interrupted,
  );
  const completedKey = completed.map((message) => message.id).join(',');
  const unread = completed.filter((message) => !readAt[message.id]).length;
  const activeSession = sessions.find((session) => session.id === activeSessionId);

  useEffect(() => {
    if (!assistantVisible || unread === 0) return;
    const ids = completedKey ? completedKey.split(',').map(Number) : [];
    const frame = window.requestAnimationFrame(() => {
      const now = Date.now();
      setReadAt((previous) => {
        const next = { ...previous };
        let changed = false;
        ids.forEach((id) => {
          if (!next[id]) {
            next[id] = now;
            changed = true;
          }
        });
        return changed ? next : previous;
      });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [assistantVisible, unread, completedKey]);

  useEffect(() => {
    const onAskAssistant = (event: Event) => {
      const detail = (event as CustomEvent<{ prompt?: string }>).detail;
      openPanel('assistant');
      if (detail?.prompt) {
        setDraft(detail.prompt);
      }
      window.requestAnimationFrame(() => {
        inputRef.current?.focus({ preventScroll: true });
      });
    };
    window.addEventListener('drme:ask-assistant', onAskAssistant);
    return () => window.removeEventListener('drme:ask-assistant', onAskAssistant);
  }, [openPanel]);

  useEffect(() => {
    if (assistantVisible) inputRef.current?.focus({ preventScroll: true });
    else if (!open && document.activeElement?.closest('#assistant')) dockRef.current?.focus();
  }, [open, assistantVisible]);

  useEffect(
    () => () => {
      if (copyTimer.current !== null) window.clearTimeout(copyTimer.current);
    },
    [],
  );

  // On phones the panel is a bottom sheet, so the page behind it must not scroll.
  useEffect(() => {
    if (!open || !window.matchMedia('(max-width: 767px)').matches) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    setScrollLocked(true);
    return () => {
      document.body.style.overflow = previous;
      setScrollLocked(false);
    };
  }, [open]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (
        (event.metaKey || event.ctrlKey) &&
        event.shiftKey &&
        ['1', '2', '3'].includes(event.key)
      ) {
        event.preventDefault();
        if (event.key === '1') openPanel('navigation');
        if (event.key === '2') openPanel('assistant');
        if (event.key === '3') openPanel('settings');
        return;
      }
      if ((event.metaKey || event.ctrlKey) && event.shiftKey && event.key === 'Backspace') {
        event.preventDefault();
        clear();
        setDraft('');
        inputRef.current?.focus({ preventScroll: true });
        return;
      }
      if (
        event.key === 'Escape' &&
        open &&
        !event.defaultPrevented &&
        !document.querySelector('[data-workspace-menu]')
      ) {
        setOpen(false);
        dockRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKey, true);
    return () => document.removeEventListener('keydown', onKey, true);
  }, [clear, open, openPanel, setOpen]);

  const navigate = (rawHref: string) => {
    const href = rawHref.startsWith('#') ? `/${rawHref}` : rawHref;
    if (!window.matchMedia('(min-width: 768px)').matches) setOpen(false);
    const hash = href.startsWith('/#') ? href.slice(1) : null;
    if (hash && window.location.pathname === '/') {
      scrollToTarget(hash === '#hero' ? 0 : hash);
      return;
    }
    router.push(href);
  };

  const copyText = async (text: string, id: number) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      if (copyTimer.current !== null) window.clearTimeout(copyTimer.current);
      copyTimer.current = window.setTimeout(() => setCopiedId(null), 1600);
    } catch {
      /* Clipboard permissions are optional; the message stays selectable. */
    }
  };

  const copyLatest = () => {
    const latest = [...messages].reverse().find((message) => message.role === 'assistant');
    if (latest) void copyText(latest.content, latest.id);
  };

  const startNewConversation = () => {
    clear();
    setDraft('');
    setReadAt({});
    setEditingId(null);
    inputRef.current?.focus({ preventScroll: true });
  };

  const headerTitle =
    panel === 'assistant'
      ? (activeSession?.title ?? 'Assistant')
      : panel === 'settings'
        ? 'Settings'
        : 'Navigation';

  return (
    <>
      {open && (
        <div
          role="separator"
          aria-label="Resize sidebar"
          aria-orientation="vertical"
          aria-valuemin={360}
          aria-valuemax={640}
          aria-valuenow={panelWidth}
          tabIndex={0}
          className={styles.resizeHandle}
          onPointerDown={(event) => {
            event.preventDefault();
            event.currentTarget.setPointerCapture(event.pointerId);
            event.currentTarget.dataset.dragging = 'true';
          }}
          onPointerMove={(event) => {
            if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
            setPanelWidth(window.innerWidth - 64 - event.clientX);
          }}
          onPointerUp={(event) => {
            event.currentTarget.releasePointerCapture(event.pointerId);
            delete event.currentTarget.dataset.dragging;
          }}
          onKeyDown={(event) => {
            if (event.key === 'ArrowLeft') {
              event.preventDefault();
              setPanelWidth(panelWidth + 16);
            } else if (event.key === 'ArrowRight') {
              event.preventDefault();
              setPanelWidth(panelWidth - 16);
            }
          }}
        />
      )}
      <SidebarRail
        open={open}
        panel={panel}
        unread={unread}
        dockRef={dockRef}
        openPanel={openPanel}
        setOpen={setOpen}
      />
      <button
        type="button"
        aria-label="Close panel"
        tabIndex={-1}
        data-open={open}
        className={styles.sheetBackdrop}
        onClick={() => setOpen(false)}
      />
      <section
        id="assistant"
        aria-label="Portfolio workspace"
        aria-hidden={!open}
        inert={!open}
        data-open={open}
        className={styles.sidebar}
      >
        <header className="flex h-11 shrink-0 items-center justify-between gap-2 border-b border-[var(--border)] px-4 max-md:h-auto max-md:pt-[calc(10px+env(safe-area-inset-top,0px))] max-md:pb-2.5">
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <span className="flex h-5 w-5 shrink-0 items-center justify-center text-[var(--text-secondary)]">
              {panel === 'navigation' && <Compass size={16} />}
              {panel === 'assistant' && <BurnIcon size={16} />}
              {panel === 'settings' && <SlidersHorizontal size={16} />}
            </span>
            <h2 className="m-0 truncate text-[13.5px] font-[560] leading-none tracking-[-0.015em] text-[var(--text)]">
              {headerTitle}
            </h2>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            {panel === 'assistant' && (
              <>
                <details ref={historyRef} className={styles.historyMenu}>
                  <summary
                    aria-label="Conversation history"
                    title="Saved conversations"
                    tabIndex={open ? undefined : -1}
                    className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-[6px] text-[var(--text-dim)] transition-colors hover:bg-[var(--glass-hover)] hover:text-[var(--text)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--geist-focus)]"
                  >
                    <History size={14} />
                  </summary>
                  <div className={styles.historyPopover}>
                    <div className={styles.historyHeading}>
                      <span>Saved conversations</span>
                      <span>{sessions.length}</span>
                    </div>
                    {sessions.length === 0 ? (
                      <p className={styles.historyEmpty}>Your conversations will appear here.</p>
                    ) : (
                      <ul className={styles.historyList}>
                        {sessions.map((session) => (
                          <li key={session.id} className={styles.historyRow}>
                            <button
                              type="button"
                              data-active={session.id === activeSessionId}
                              className={styles.historySelect}
                              onClick={() => {
                                switchSession(session.id);
                                if (historyRef.current) historyRef.current.open = false;
                              }}
                            >
                              <span>{session.title}</span>
                              <time dateTime={new Date(session.updatedAt).toISOString()}>
                                {new Intl.DateTimeFormat(undefined, {
                                  month: 'short',
                                  day: 'numeric',
                                }).format(session.updatedAt)}
                              </time>
                            </button>
                            <button
                              type="button"
                              aria-label={`Delete ${session.title}`}
                              title="Delete conversation"
                              className={styles.historyDelete}
                              onClick={() => deleteSession(session.id)}
                            >
                              <Trash size={13} />
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </details>
                <button
                  type="button"
                  onClick={startNewConversation}
                  aria-label="Start a new conversation"
                  aria-keyshortcuts="Control Shift Backspace"
                  title="New conversation · Ctrl+Shift+Backspace"
                  tabIndex={open ? undefined : -1}
                  className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-[6px] text-[var(--text-dim)] transition-colors hover:bg-[var(--glass-hover)] hover:text-[var(--text)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--geist-focus)]"
                >
                  <MessageSquarePlus size={14} />
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close sidebar"
              title="Close · Esc"
              tabIndex={open ? undefined : -1}
              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-[6px] text-[var(--text-dim)] transition-colors hover:bg-[var(--glass-hover)] hover:text-[var(--text)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--geist-focus)]"
            >
              <X size={14} />
            </button>
          </div>
        </header>

        {panel === 'navigation' && (
          <div className={styles.utilityBody} data-lenis-prevent>
            <SidebarNavigation
              onNavigate={() => {
                if (!window.matchMedia('(min-width: 768px)').matches) setOpen(false);
              }}
            />
          </div>
        )}
        {panel === 'settings' && (
          <div className={styles.utilityBody} data-lenis-prevent>
            <PreferencesPanel
              model={model}
              onModelChange={setModel}
              modelDisabled={sending}
            />
          </div>
        )}

        <AssistantChat
          visible={panel === 'assistant'}
          open={open}
          pathname={pathname}
          sectionId={active.sectionId ?? undefined}
          model={model}
          onModelChange={setModel}
          messages={messages}
          sending={sending}
          quota={quota}
          readAt={readAt}
          copiedId={copiedId}
          draft={draft}
          setDraft={setDraft}
          editingId={editingId}
          setEditingId={setEditingId}
          inputRef={inputRef}
          onSend={send}
          onStop={stop}
          onRegenerate={regenerate}
          onEditMessage={editMessage}
          onNewConversation={startNewConversation}
          onCopyText={copyText}
          onCopyLatest={copyLatest}
          onNavigate={navigate}
        />
      </section>
    </>
  );
}
