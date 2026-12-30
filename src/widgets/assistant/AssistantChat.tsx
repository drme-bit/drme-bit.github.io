'use client';

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type RefObject,
} from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  CheckCheck,
  ChevronDown,
  Copy,
  LocateFixed,
  Pencil,
  RotateCcw,
  Square,
  Terminal,
  X,
} from 'lucide-react';
import { ArrowDown, ArrowUp, Warning } from '@/shared/ui/Icon';
import { BurnIcon } from '@/widgets/assistant/BurnIcon';
import { ASSISTANT_QUOTA_LIMIT } from '@/app/api/assistant/quota';
import {
  ASSISTANT_COMMANDS,
  ASSISTANT_MODELS,
  assistantModelLabel,
  filterAssistantCommands,
  type AssistantCommand,
  type AssistantModelId,
} from '@/entities/assistant';
import { ThinkingTool } from '@/shared/ui/agent-elements/ThinkingTool';
import { StreamingText } from '@/components/ui/streaming-text';
import type { SuggestedPrompt } from '@/components/ui/streaming-text-utils/types';
import AssistantMarkdown from '@/widgets/assistant/AssistantMarkdown';
import type {
  AssistantMessage,
  AssistantPageContext,
  AssistantQuota,
} from '@/widgets/assistant/useAssistant';

const STARTER_PROMPTS = [
  'Which projects best show backend and systems work?',
  'Tell me about Nexagon and the technical decisions behind it.',
  'What experience is most relevant for a product team?',
  'How can I get in touch with Vyacheslav?',
] as const;

function formatSectionLabel(sectionId?: string): string | null {
  if (!sectionId) return null;
  const labels: Record<string, string> = {
    about: 'About me',
    experience: 'Experience',
    projects: 'Projects',
    blog: 'Blog',
    reviews: 'Reviews',
    contact: 'Contact',
  };
  return labels[sectionId] ?? sectionId[0].toUpperCase() + sectionId.slice(1);
}

function formatClock(timestamp?: number): string {
  if (!timestamp) return '';
  return new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit' }).format(
    timestamp,
  );
}

function messageStamp(message: AssistantMessage, readAt: Record<number, number>): string {
  const parts: string[] = [];
  if (message.createdAt) {
    parts.push(`${message.role === 'user' ? 'Sent' : 'Answered'} ${formatClock(message.createdAt)}`);
  }
  if (message.editedAt) parts.push(`Edited ${formatClock(message.editedAt)}`);
  const read = message.readAt ?? (message.role === 'assistant' ? readAt[message.id] : undefined);
  if (read) parts.push(`Read ${formatClock(read)}`);
  return parts.join(' · ');
}

function ToolTrail({ tools }: { tools: NonNullable<AssistantMessage['tools']> }) {
  const [expanded, setExpanded] = useState(false);

  if (tools.length === 0) return null;

  return (
    <div className="mb-3">
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        className="inline-flex cursor-pointer items-center gap-1.5 rounded-[6px] border border-[var(--border)] bg-[var(--bg-elevated)]/70 px-2.5 py-1 font-mono text-[11px] text-[var(--text-secondary)] transition-colors hover:border-[var(--border-hover)] hover:text-[var(--text)]"
      >
        <Check size={11} className="text-[var(--accent-success)]" />
        <span>
          {tools.length === 1 ? tools[0].label : `Used ${tools.length} context tools`}
        </span>
        <ChevronDown
          size={12}
          className={`text-[var(--text-dim)] transition-transform duration-150 ${expanded ? 'rotate-180' : ''}`}
        />
      </button>
      {expanded && (
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          {tools.map((tool) => (
            <span
              key={tool.id}
              className="inline-flex items-center gap-1 rounded-[4px] border border-[var(--border)] bg-[var(--bg-elevated)]/40 px-2 py-0.5 font-mono text-[10.5px] text-[var(--text-dim)]"
            >
              {tool.status === 'done' && (
                <Check size={10} className="text-[var(--accent-success)]" />
              )}
              <span>{tool.label}</span>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

export interface AssistantChatProps {
  visible: boolean;
  open: boolean;
  pathname: string;
  sectionId?: string;
  model: AssistantModelId;
  onModelChange: (model: AssistantModelId) => void;
  messages: AssistantMessage[];
  sending: boolean;
  quota: AssistantQuota;
  readAt: Record<number, number>;
  copiedId: number | null;
  draft: string;
  setDraft: (value: string) => void;
  editingId: number | null;
  setEditingId: (id: number | null) => void;
  inputRef: RefObject<HTMLTextAreaElement | null>;
  onSend: (
    text: string,
    context?: AssistantPageContext,
    options?: { skipUser?: boolean; edited?: boolean },
  ) => Promise<void>;
  onStop: () => void;
  onRegenerate: (context?: AssistantPageContext) => void;
  onEditMessage: (id: number) => string | null;
  onNewConversation: () => void;
  onCopyText: (text: string, id: number) => Promise<void>;
  onCopyLatest: () => void;
  onNavigate: (href: string) => void;
}

export function AssistantChat({
  visible,
  open,
  pathname,
  sectionId,
  model,
  onModelChange,
  messages,
  sending,
  quota,
  readAt,
  copiedId,
  draft,
  setDraft,
  editingId,
  setEditingId,
  inputRef,
  onSend,
  onStop,
  onRegenerate,
  onEditMessage,
  onNewConversation,
  onCopyText,
  onCopyLatest,
  onNavigate,
}: AssistantChatProps) {
  const [showJump, setShowJump] = useState(false);
  const [commandIndex, setCommandIndex] = useState(0);
  const [dismissedSection, setDismissedSection] = useState<string | null>(null);
  const [modelMenuOpen, setModelMenuOpen] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const modelMenuRef = useRef<HTMLDivElement>(null);
  const stickRef = useRef(true);

  const attachedSectionId =
    sectionId && sectionId !== dismissedSection ? sectionId : undefined;
  const attachedSectionLabel = formatSectionLabel(attachedSectionId);

  const streamingMessage = messages.find((message) => message.streaming);
  const hasAnswerContent = messages.some(
    (message) => message.streaming && message.content.length > 0,
  );
  const thinkingLabel =
    streamingMessage?.tools && streamingMessage.tools.length > 0
      ? streamingMessage.tools[streamingMessage.tools.length - 1].label
      : 'Thinking…';
  const lastAssistantId = [...messages]
    .reverse()
    .find((message) => message.role === 'assistant' && !message.streaming)?.id;

  const followUps = useMemo<SuggestedPrompt[]>(() => {
    if (sending) return [];
    const latest = [...messages]
      .reverse()
      .find((message) => message.role === 'assistant' && !message.streaming && message.content);
    if (!latest || latest.error || latest.interrupted) return [];

    const items: SuggestedPrompt[] = [];
    latest.sources?.slice(0, 2).forEach((source, index) => {
      const prompt = `Tell me more about ${source.title}`;
      items.push({ id: `source-${latest.id}-${index}`, label: prompt, value: `${prompt}.` });
    });
    if (pathname.startsWith('/projects')) {
      items.push({
        id: `project-${latest.id}`,
        label: 'Compare this project with the others',
        value: 'How does this project compare with your other work?',
      });
    } else if (pathname.startsWith('/blog')) {
      items.push({
        id: `blog-${latest.id}`,
        label: 'Summarize the writing style',
        value: 'Summarize the writing style across your posts.',
      });
    } else {
      items.push({
        id: `contact-${latest.id}`,
        label: 'How can I get in touch?',
        value: 'How can I get in touch with Vyacheslav?',
      });
    }
    STARTER_PROMPTS.forEach((starter, index) => {
      if (items.length >= 3) return;
      items.push({
        id: `starter-${latest.id}-${index}`,
        label: starter,
        value: starter,
      });
    });
    return items.slice(0, 3);
  }, [messages, pathname, sending]);

  const commandQuery = draft.startsWith('/') && !/\s/.test(draft) ? draft : '';
  const commandMatches = useMemo(
    () => (commandQuery ? filterAssistantCommands(commandQuery) : []),
    [commandQuery],
  );
  const showCommands = commandMatches.length > 0;
  const lowQuota = !quota.blocked && quota.remaining <= 5;

  useEffect(() => {
    const input = inputRef.current;
    if (!input) return;
    input.style.height = 'auto';
    input.style.height = `${Math.min(160, input.scrollHeight)}px`;
  }, [draft, inputRef]);

  useEffect(() => {
    if (stickRef.current) {
      listRef.current?.scrollTo({
        top: listRef.current.scrollHeight,
        behavior: sending ? 'instant' : 'smooth',
      });
    }
  }, [messages, sending, open]);

  useEffect(() => {
    if (!modelMenuOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!modelMenuRef.current?.contains(event.target as Node)) {
        setModelMenuOpen(false);
      }
    };
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setModelMenuOpen(false);
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [modelMenuOpen]);

  const handlePortfolioLink = (event: MouseEvent<HTMLAnchorElement>, href: string) => {
    event.preventDefault();
    onNavigate(href);
  };

  const runCommand = (command: AssistantCommand) => {
    setDraft('');
    setCommandIndex(0);
    if (command.kind === 'navigate' && command.target) {
      onNavigate(command.target);
      return;
    }
    if (command.kind === 'prompt' && command.prompt) {
      setDraft(command.prompt);
      requestAnimationFrame(() => inputRef.current?.focus({ preventScroll: true }));
      return;
    }
    if (command.action === 'new') onNewConversation();
    else if (command.action === 'stop') onStop();
    else if (command.action === 'copy') onCopyLatest();
  };

  const submit = (raw: string, options?: { edited?: boolean }) => {
    const text = raw.trim();
    if (!text || sending) return;
    const edited = options?.edited ?? editingId !== null;
    setEditingId(null);

    if (text.startsWith('/')) {
      const token = text.split(/\s+/)[0];
      const command = ASSISTANT_COMMANDS.find((entry) => entry.name === token);
      if (command) {
        runCommand(command);
        return;
      }
    }

    setDraft('');
    stickRef.current = true;
    setShowJump(false);
    void onSend(text, { pathname, sectionId: attachedSectionId }, { edited });
  };

  const handleEditMessage = (id: number) => {
    const content = onEditMessage(id);
    if (content === null) return;
    setEditingId(id);
    setDraft(content);
    requestAnimationFrame(() => inputRef.current?.focus({ preventScroll: true }));
  };

  const onListScroll = () => {
    const element = listRef.current;
    if (!element) return;
    const nearBottom = element.scrollHeight - element.scrollTop - element.clientHeight < 80;
    stickRef.current = nearBottom;
    setShowJump(!nearBottom);
  };

  const jumpToLatest = () => {
    stickRef.current = true;
    setShowJump(false);
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
    inputRef.current?.focus({ preventScroll: true });
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Escape' && editingId !== null) {
      event.preventDefault();
      setEditingId(null);
      setDraft('');
      return;
    }
    if (showCommands) {
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        setCommandIndex((index) => (index + 1) % commandMatches.length);
        return;
      }
      if (event.key === 'ArrowUp') {
        event.preventDefault();
        setCommandIndex((index) => (index - 1 + commandMatches.length) % commandMatches.length);
        return;
      }
      if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
        event.preventDefault();
        const command = commandMatches[Math.min(commandIndex, commandMatches.length - 1)];
        if (command) runCommand(command);
        return;
      }
    }
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      submit(draft);
    }
  };

  return (
    <div
      className="relative flex min-h-0 flex-1 flex-col [--composer-space:156px] max-md:[--composer-space:140px]"
      style={!visible ? { display: 'none' } : undefined}
    >
      {/* Message stream */}
      <div
        ref={listRef}
        onScroll={onListScroll}
        data-lenis-prevent
        className="flex min-h-0 flex-1 touch-pan-y flex-col overflow-y-auto overscroll-y-contain px-5 pt-6 pb-[calc(var(--composer-space)+16px)] max-md:px-3.5 max-md:pt-4"
      >
        <div className="mx-auto flex w-full max-w-[68ch] flex-1 flex-col gap-6 max-md:gap-5">
          {quota.blocked && (
            <div
              role="alert"
              className="flex shrink-0 items-start gap-2.5 rounded-[8px] border border-amber-400/25 bg-amber-400/[0.06] px-3.5 py-2.5"
            >
              <Warning size={14} className="mt-0.5 shrink-0 text-amber-300" aria-hidden="true" />
              <div className="min-w-0">
                <p className="m-0 text-[0.76rem] font-medium text-[var(--text)]">
                  Daily assistant limit reached
                </p>
                <p className="mt-1 mb-0 text-[0.68rem] leading-[1.5] text-[var(--text-secondary)]">
                  You&apos;ve used all {ASSISTANT_QUOTA_LIMIT} questions for today. New questions
                  will be available in about {quota.resetHours}h.
                </p>
              </div>
            </div>
          )}

          {messages.length === 0 && !sending && (
            <div className="flex flex-col gap-5 pt-2">
              <div className="flex items-start gap-3">
                <span className="mt-0.5 shrink-0">
                  <BurnIcon size={20} />
                </span>
                <h2 className="m-0 text-[18px] font-[560] leading-[1.35] tracking-[-0.025em] text-[var(--text)]">
                  Ask about projects, stack, or how to work together.
                </h2>
              </div>

              <div
                className="flex flex-col divide-y divide-[var(--border)] border-y border-[var(--border)]"
                aria-label="Starter prompts"
              >
                {STARTER_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    disabled={sending || quota.blocked}
                    onClick={() => submit(prompt)}
                    className="group flex min-h-10 cursor-pointer items-center justify-between gap-3 py-2.5 text-left text-[13px] leading-[1.45] text-[var(--text-secondary)] transition-colors hover:text-[var(--text)] focus-visible:rounded-[4px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--geist-focus)] disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    <span>{prompt}</span>
                    <ArrowRight
                      size={14}
                      aria-hidden="true"
                      className="shrink-0 text-[var(--text-ghost)] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-[var(--text-secondary)]"
                    />
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((message, index) => {
            const previous = index > 0 ? messages[index - 1] : undefined;
            const showAssistantHeader =
              message.role === 'assistant' && previous?.role !== 'assistant';

            return message.role === 'user' ? (
              <div
                key={message.id}
                className="group animate-msg-in flex w-full min-w-0 flex-col items-end"
              >
                <div className="max-w-[85%] rounded-[8px] rounded-br-[4px] border border-[var(--border)] bg-[color-mix(in_srgb,var(--text)_6%,var(--bg))] px-4 py-2.5 text-[14px] leading-[1.68] whitespace-pre-wrap text-[var(--text)] max-md:px-3.5 max-md:py-2 max-md:text-[13.5px]">
                  <AssistantMarkdown content={message.content} onAction={onNavigate} />
                </div>
                <div className="mt-1.5 flex items-center gap-2 opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100 [@media(hover:none)]:opacity-100">
                  <span className="font-mono text-[10px] text-[var(--text-dim)]">
                    {messageStamp(message, readAt)}
                  </span>
                  <button
                    type="button"
                    className="inline-flex cursor-pointer items-center gap-1 rounded-[5px] px-1.5 py-0.5 text-[10.5px] text-[var(--text-dim)] transition-colors hover:bg-[var(--glass-hover)] hover:text-[var(--text)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--geist-focus)] disabled:cursor-default disabled:opacity-40"
                    onClick={() => handleEditMessage(message.id)}
                    disabled={sending}
                    aria-label="Edit this message"
                  >
                    <Pencil size={11} />
                    Edit
                  </button>
                </div>
              </div>
            ) : (
              <div key={message.id} className="group animate-msg-in w-full min-w-0">
                {showAssistantHeader && (
                  <div className="mb-2 flex items-center gap-2">
                    <BurnIcon size={15} />
                    <span className="font-mono text-[11px] font-medium tracking-[0.02em] text-[var(--text-secondary)]">
                      Assistant
                    </span>
                    {message.offline && (
                      <span className="rounded-[4px] border border-[var(--border)] px-1.5 py-px font-mono text-[9.5px] text-[var(--text-dim)]">
                        local context
                      </span>
                    )}
                  </div>
                )}

                <div className="min-w-0 pl-6 text-[14.5px] leading-[1.7] text-[var(--text)] max-md:pl-0 max-md:text-[14px]">
                  {message.tools && message.tools.length > 0 && message.content && (
                    <ToolTrail tools={message.tools} />
                  )}
                  {message.streaming && !message.content && (
                    <div className="flex min-h-7 items-center">
                      <ThinkingTool label={thinkingLabel} />
                    </div>
                  )}
                  {message.content && (
                    <AssistantMarkdown
                      content={message.content}
                      streaming={Boolean(message.streaming)}
                      onAction={onNavigate}
                    />
                  )}
                  {message.interrupted && (
                    <p className="mt-2 font-mono text-[11px] text-[var(--text-dim)]">
                      Response stopped
                    </p>
                  )}

                  {!message.streaming && message.sources && message.sources.length > 0 && (
                    <nav
                      aria-label="Related portfolio content"
                      className="mt-3.5 flex flex-wrap items-center gap-1.5 whitespace-normal"
                    >
                      {message.sources.map((source) => {
                        const href = source.href.startsWith('#') ? `/${source.href}` : source.href;
                        return (
                          <a
                            key={source.href}
                            href={href}
                            title={source.description}
                            onClick={(event) => handlePortfolioLink(event, href)}
                            className="inline-flex items-center gap-1 rounded-[6px] border border-[var(--border)] bg-[var(--bg-elevated)]/60 px-2.5 py-1 text-[11.5px] font-medium text-[var(--text-secondary)] no-underline outline-none transition-colors hover:border-[var(--border-hover)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text)] focus-visible:border-[var(--geist-focus)]"
                          >
                            <span>{source.title}</span>
                            <ArrowUpRight
                              size={11}
                              aria-hidden="true"
                              className="shrink-0 text-[var(--text-dim)]"
                            />
                          </a>
                        );
                      })}
                    </nav>
                  )}

                  {!message.streaming && message.content && (
                    <div className="mt-2.5 flex items-center gap-1 opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100 [@media(hover:none)]:opacity-100">
                      <button
                        type="button"
                        className="inline-flex cursor-pointer items-center gap-1 rounded-[5px] px-1.5 py-1 text-[10.5px] text-[var(--text-dim)] transition-colors hover:bg-[var(--glass-hover)] hover:text-[var(--text)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--geist-focus)]"
                        onClick={() => void onCopyText(message.content, message.id)}
                        aria-label="Copy this answer"
                      >
                        {copiedId === message.id ? <CheckCheck size={12} /> : <Copy size={12} />}
                        {copiedId === message.id ? 'Copied' : 'Copy'}
                      </button>
                      {message.id === lastAssistantId && (
                        <button
                          type="button"
                          className="inline-flex cursor-pointer items-center gap-1 rounded-[5px] px-1.5 py-1 text-[10.5px] text-[var(--text-dim)] transition-colors hover:bg-[var(--glass-hover)] hover:text-[var(--text)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--geist-focus)] disabled:cursor-default disabled:opacity-40"
                          onClick={() =>
                            onRegenerate({ pathname, sectionId: attachedSectionId })
                          }
                          disabled={sending}
                          aria-label="Regenerate this answer"
                        >
                          <RotateCcw size={12} />
                          Regenerate
                        </button>
                      )}
                      <span className="ml-auto font-mono text-[10px] text-[var(--text-dim)]">
                        {messageStamp(message, readAt)}
                      </span>
                    </div>
                  )}

                  {message.id === lastAssistantId && followUps.length > 0 && (
                    <StreamingText
                      text=""
                      followUps={followUps}
                      onFollowUp={(prompt) => submit(prompt.value ?? prompt.label)}
                      className="mt-3 max-w-full [&_button]:text-[var(--text-secondary)] [&_button:hover]:text-[var(--text)] [&_p]:text-[var(--text-secondary)]"
                    />
                  )}
                </div>
              </div>
            );
          })}

          {sending && !hasAnswerContent && !streamingMessage && (
            <div className="animate-msg-in w-full min-w-0">
              <div className="mb-2 flex items-center gap-2">
                <BurnIcon size={15} />
                <span className="font-mono text-[11px] font-medium text-[var(--text-secondary)]">
                  Assistant
                </span>
              </div>
              <div className="flex min-h-7 items-center pl-6 max-md:pl-0">
                <ThinkingTool label={thinkingLabel} />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Scroll-to-latest floating button */}
      <button
        type="button"
        onClick={jumpToLatest}
        aria-label="Scroll to latest messages"
        tabIndex={open && showJump ? undefined : -1}
        style={{ bottom: 'calc(var(--composer-space) - 8px)', zIndex: 3 }}
        className={`absolute left-1/2 flex size-8 -translate-x-1/2 cursor-pointer items-center justify-center rounded-[8px] border border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--text-dim)] shadow-md outline-none transition-all duration-200 hover:border-[var(--border-hover)] hover:text-[var(--text)] focus-visible:text-[var(--text)] ${
          showJump ? 'scale-100 opacity-100' : 'pointer-events-none scale-75 opacity-0'
        }`}
      >
        <ArrowDown size={14} />
      </button>

      {/* Composer */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] bg-[linear-gradient(to_bottom,transparent,color-mix(in_srgb,var(--bg)_90%,transparent)_26%,var(--bg)_52%)] px-4 pt-8 pb-3.5 *:pointer-events-auto max-md:px-3 max-md:pt-5 max-md:pb-[max(12px,env(safe-area-inset-bottom,0px))]">
        <div className="relative mx-auto w-full max-w-[68ch]">
          {editingId !== null && (
            <div className="mb-1.5 flex items-center justify-between gap-2 rounded-[6px] border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-1.5 text-[11px] text-[var(--text-secondary)]">
              <span>Editing message · Esc to cancel</span>
              <button
                type="button"
                className="cursor-pointer rounded-[4px] border-0 bg-transparent px-1.5 py-0.5 text-[11px] text-[var(--text-dim)] hover:bg-[var(--glass-hover)] hover:text-[var(--text)] focus-visible:outline-none"
                onClick={() => {
                  setEditingId(null);
                  setDraft('');
                }}
              >
                Cancel
              </button>
            </div>
          )}

          {showCommands && (
            <div
              className="absolute inset-x-0 bottom-[calc(100%+6px)] z-20 flex max-h-[min(320px,50vh)] flex-col gap-px overflow-y-auto rounded-[8px] border border-[var(--border)] bg-[var(--bg-elevated)] p-1 shadow-lg"
              role="listbox"
              aria-label="Assistant commands"
            >
              {commandMatches.map((command, index) => (
                <button
                  key={command.id}
                  type="button"
                  role="option"
                  aria-selected={index === commandIndex}
                  data-active={index === commandIndex}
                  className="flex w-full min-w-0 cursor-pointer items-center gap-2 rounded-[5px] px-2.5 py-[7px] text-left text-[var(--text-secondary)] hover:bg-[var(--glass-hover)] hover:text-[var(--text)] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--geist-focus)] data-[active=true]:bg-[var(--glass-hover)] data-[active=true]:text-[var(--text)]"
                  onMouseEnter={() => setCommandIndex(index)}
                  onClick={() => runCommand(command)}
                >
                  <Terminal size={13} className="shrink-0 text-[var(--text-dim)]" />
                  <span className="shrink-0 font-mono text-[11px] text-[var(--text)]">
                    {command.name}
                  </span>
                  <span className="truncate text-[11px] text-[var(--text-dim)]">
                    {command.description}
                  </span>
                </button>
              ))}
            </div>
          )}

          <form
            onSubmit={(event) => {
              event.preventDefault();
              submit(draft);
            }}
            className="flex flex-col gap-1.5 rounded-[8px] border border-[var(--border)] bg-[var(--bg-elevated)] p-2.5 pl-3.5 shadow-[0_6px_24px_rgba(0,0,0,0.14)] transition-colors duration-150 focus-within:border-[var(--border-hover)]"
          >
            {attachedSectionLabel && (
              <div className="flex items-center">
                <span className="inline-flex items-center gap-1.5 rounded-[5px] border border-[var(--border)] bg-[var(--bg)] px-2 py-0.5 text-[11px] text-[var(--text-secondary)]">
                  <LocateFixed size={11} className="text-[var(--text-dim)]" aria-hidden="true" />
                  <span>{attachedSectionLabel}</span>
                  <button
                    type="button"
                    onClick={() => setDismissedSection(sectionId ?? null)}
                    aria-label={`Remove ${attachedSectionLabel} context`}
                    className="ml-0.5 flex size-3.5 cursor-pointer items-center justify-center rounded-[3px] text-[var(--text-dim)] transition-colors hover:bg-[var(--glass-hover)] hover:text-[var(--text)]"
                  >
                    <X size={10} />
                  </button>
                </span>
              </div>
            )}

            <div className="flex items-end gap-2.5">
              <textarea
                ref={inputRef}
                value={draft}
                onChange={(event) => {
                  setDraft(event.target.value);
                  setCommandIndex(0);
                }}
                rows={1}
                onKeyDown={handleKeyDown}
                placeholder={quota.blocked ? 'Quota reached — back tomorrow' : 'Ask anything…'}
                aria-label="Message the assistant"
                maxLength={2000}
                autoComplete="off"
                disabled={quota.blocked}
                tabIndex={open ? undefined : -1}
                className="min-h-[28px] max-h-[160px] min-w-0 flex-1 resize-none bg-transparent py-0.5 text-[14px] leading-[1.55] text-[var(--text)] outline-none placeholder:text-[var(--text-dim)] disabled:opacity-60 max-md:text-base"
              />
              <button
                type={sending ? 'button' : 'submit'}
                onClick={sending ? onStop : undefined}
                disabled={!sending && (!draft.trim() || quota.blocked)}
                aria-label={sending ? 'Stop response' : 'Send message'}
                title={sending ? 'Stop response' : 'Send message'}
                tabIndex={open ? undefined : -1}
                className="flex h-[30px] w-[30px] shrink-0 cursor-pointer items-center justify-center rounded-[6px] border-0 bg-[var(--text)] text-[var(--bg)] outline-none transition-all duration-150 hover:opacity-85 focus-visible:opacity-85 active:scale-95 disabled:cursor-not-allowed disabled:opacity-25"
              >
                {sending ? <Square size={12} fill="currentColor" /> : <ArrowUp size={14} />}
              </button>
            </div>
          </form>

          <div className="flex items-center justify-between gap-2 px-1 pt-2 text-[10.5px] text-[var(--text-dim)]">
            {lowQuota ? (
              <span className="text-[var(--accent-warning,theme(colors.amber.500))]">
                {quota.remaining} {quota.remaining === 1 ? 'question' : 'questions'} left today
              </span>
            ) : (
              <span>/ commands · ⇧↵ newline</span>
            )}

            <div ref={modelMenuRef} className="relative">
              <button
                type="button"
                disabled={sending}
                tabIndex={open ? undefined : -1}
                aria-haspopup="listbox"
                aria-expanded={modelMenuOpen}
                aria-label="Select assistant model"
                onClick={() => setModelMenuOpen((prev) => !prev)}
                className="inline-flex cursor-pointer items-center gap-1 rounded-[5px] px-1.5 py-0.5 font-mono text-[10.5px] text-[var(--text-dim)] transition-colors hover:bg-[var(--glass-hover)] hover:text-[var(--text)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--geist-focus)] disabled:cursor-default disabled:opacity-50"
              >
                <span>{assistantModelLabel(model)}</span>
                <ChevronDown size={11} />
              </button>

              {modelMenuOpen && (
                <div
                  role="listbox"
                  aria-label="Assistant models"
                  className="absolute right-0 bottom-[calc(100%+6px)] z-20 flex w-[200px] flex-col gap-px rounded-[8px] border border-[var(--border)] bg-[var(--bg-elevated)] p-1 shadow-lg"
                >
                  {ASSISTANT_MODELS.map((entry) => {
                    const active = entry.id === model;
                    return (
                      <button
                        key={entry.id}
                        type="button"
                        role="option"
                        aria-selected={active}
                        onClick={() => {
                          onModelChange(entry.id);
                          setModelMenuOpen(false);
                        }}
                        className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-[5px] px-2.5 py-1.5 text-left transition-colors hover:bg-[var(--glass-hover)]"
                      >
                        <span className="min-w-0">
                          <span className="block text-[11.5px] font-medium text-[var(--text)]">
                            {entry.label}
                          </span>
                          <span className="block truncate text-[10px] text-[var(--text-dim)]">
                            {entry.note}
                          </span>
                        </span>
                        {active && <Check size={12} className="shrink-0 text-[var(--text)]" />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
