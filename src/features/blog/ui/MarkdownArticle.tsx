'use client';

import type { ReactNode } from 'react';
import CodeBlock from '@/shared/ui/CodeBlock/CodeBlock';
import { scrollToTarget } from '@/widgets/smooth-scrolling/lenisStore';

function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/[`*_~]/g, '')
    .replace(/[^a-z0-9а-яё\s-]/gi, '')
    .trim()
    .replace(/\s+/g, '-');
}

function renderInline(text: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  const pattern = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\([^)]+\))/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith('`')) {
      nodes.push(
        <code
          key={key++}
          className="rounded-[4px] border border-[var(--border)] bg-[var(--bg-elevated)] px-1.5 py-[1px] font-mono text-[0.84em] text-[var(--text)]"
        >
          {token.slice(1, -1)}
        </code>,
      );
    } else if (token.startsWith('**')) {
      nodes.push(
        <strong key={key++} className="font-medium text-[var(--text)]">
          {token.slice(2, -2)}
        </strong>,
      );
    } else if (token.startsWith('*')) {
      nodes.push(
        <em key={key++} className="italic text-[var(--text)]/90">
          {token.slice(1, -1)}
        </em>,
      );
    } else if (token.startsWith('[')) {
      const linkMatch = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(token);
      if (linkMatch) {
        const external = /^https?:\/\//.test(linkMatch[2]);
        nodes.push(
          <a
            key={key++}
            href={linkMatch[2]}
            target={external ? '_blank' : undefined}
            rel={external ? 'noopener noreferrer' : undefined}
            className="text-[var(--text)] underline decoration-[var(--border-hover)] underline-offset-4 transition-colors hover:decoration-[var(--text)]"
          >
            {linkMatch[1]}
          </a>,
        );
      }
    }
    lastIndex = match.index + token.length;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }
  return nodes;
}

type Block =
  | { type: 'h2'; id: string; text: string }
  | { type: 'h3'; id: string; text: string }
  | { type: 'p'; text: string }
  | { type: 'code'; lang: string; code: string }
  | { type: 'ul'; items: string[] }
  | { type: 'ol'; items: string[] }
  | { type: 'quote'; text: string }
  | { type: 'hr' }
  | { type: 'table'; headers: string[]; rows: string[][] };

function parseTableRow(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((cell) => cell.trim());
}

function parseBlocks(markdown: string): Block[] {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  const blocks: Block[] = [];
  let i = 0;

  while (i < lines.length) {
    const raw = lines[i];
    const trimmed = raw.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      blocks.push({ type: 'hr' });
      i += 1;
      continue;
    }

    if (trimmed.startsWith('```')) {
      const lang = trimmed.slice(3).trim();
      const codeLines: string[] = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i += 1;
      }
      i += 1;
      blocks.push({ type: 'code', lang, code: codeLines.join('\n') });
      continue;
    }

    if (
      trimmed.includes('|') &&
      i + 1 < lines.length &&
      /^\|?(\s*:?-{3,}:?\s*\|)+\s*:?-{3,}:?\s*\|?$/.test(lines[i + 1].trim())
    ) {
      const headers = parseTableRow(trimmed);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().includes('|')) {
        rows.push(parseTableRow(lines[i]));
        i += 1;
      }
      blocks.push({ type: 'table', headers, rows });
      continue;
    }

    if (trimmed.startsWith('## ')) {
      const text = trimmed.slice(3).trim();
      blocks.push({ type: 'h2', id: slugifyHeading(text), text });
      i += 1;
      continue;
    }

    if (trimmed.startsWith('### ')) {
      const text = trimmed.slice(4).trim();
      blocks.push({ type: 'h3', id: slugifyHeading(text), text });
      i += 1;
      continue;
    }

    if (trimmed.startsWith('> ')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ''));
        i += 1;
      }
      blocks.push({ type: 'quote', text: quoteLines.join(' ') });
      continue;
    }

    if (/^[-*]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*]\s+/, ''));
        i += 1;
      }
      blocks.push({ type: 'ul', items });
      continue;
    }

    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ''));
        i += 1;
      }
      blocks.push({ type: 'ol', items });
      continue;
    }

    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^(-{3,}|\*{3,}|_{3,})$/.test(lines[i].trim()) &&
      !lines[i].trim().startsWith('```') &&
      !lines[i].trim().startsWith('## ') &&
      !lines[i].trim().startsWith('### ') &&
      !lines[i].trim().startsWith('> ') &&
      !/^[-*]\s+/.test(lines[i].trim()) &&
      !/^\d+\.\s+/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i].trim());
      i += 1;
    }
    blocks.push({ type: 'p', text: paraLines.join(' ') });
  }

  return blocks;
}

export function MarkdownArticle({ content }: { content: string }) {
  const blocks = parseBlocks(content);

  const jumpToAnchor = (id: string) => {
    window.history.replaceState(null, '', `#${id}`);
    scrollToTarget(`#${id}`);
  };

  return (
    <div className="flex flex-col gap-5 text-[15.5px] leading-[1.78] text-[var(--text-secondary)]">
      {blocks.map((block, index) => {
        switch (block.type) {
          case 'h2':
            return (
              <h2
                key={index}
                id={block.id}
                className="group/h mt-8 mb-0.5 scroll-mt-20 font-display text-[1.38rem] font-medium leading-[1.28] tracking-[-0.024em] text-[var(--text)] first:mt-0"
              >
                <a
                  href={`#${block.id}`}
                  onClick={(event) => {
                    event.preventDefault();
                    jumpToAnchor(block.id);
                  }}
                  className="inline-flex items-baseline gap-2 text-inherit no-underline"
                >
                  <span>{block.text}</span>
                  <span
                    aria-hidden="true"
                    className="font-mono text-[0.85em] font-normal text-[var(--text-dim)] opacity-0 transition-opacity duration-150 group-hover/h:opacity-100"
                  >
                    #
                  </span>
                </a>
              </h2>
            );
          case 'h3':
            return (
              <h3
                key={index}
                id={block.id}
                className="group/h mt-5 mb-0 scroll-mt-20 font-display text-[1.08rem] font-medium leading-[1.35] tracking-[-0.015em] text-[var(--text)]"
              >
                <a
                  href={`#${block.id}`}
                  onClick={(event) => {
                    event.preventDefault();
                    jumpToAnchor(block.id);
                  }}
                  className="inline-flex items-baseline gap-1.5 text-inherit no-underline"
                >
                  <span>{block.text}</span>
                  <span
                    aria-hidden="true"
                    className="font-mono text-[0.85em] font-normal text-[var(--text-dim)] opacity-0 transition-opacity duration-150 group-hover/h:opacity-100"
                  >
                    #
                  </span>
                </a>
              </h3>
            );
          case 'p':
            return (
              <p key={index} className="m-0">
                {renderInline(block.text)}
              </p>
            );
          case 'code':
            return (
              <div key={index} className="my-1.5">
                <CodeBlock code={block.code} lang={block.lang || undefined} />
              </div>
            );
          case 'quote':
            return (
              <blockquote
                key={index}
                className="my-1.5 border-l-2 border-[var(--border-hover)] pl-4 text-[14.5px] leading-[1.72] text-[var(--text-secondary)]"
              >
                {renderInline(block.text)}
              </blockquote>
            );
          case 'hr':
            return <hr key={index} className="my-4 border-0 border-t border-[var(--border)]" />;
          case 'table':
            return (
              <div
                key={index}
                className="my-2 overflow-x-auto rounded-[8px] border border-[var(--border)]"
              >
                <table className="w-full border-collapse text-left text-[13.5px]">
                  <thead>
                    <tr className="border-b border-[var(--border)] bg-[var(--bg-elevated)]/70">
                      {block.headers.map((header, idx) => (
                        <th
                          key={idx}
                          className="px-3.5 py-2.5 font-medium text-[var(--text)]"
                        >
                          {renderInline(header)}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border)]">
                    {block.rows.map((row, rIdx) => (
                      <tr key={rIdx}>
                        {row.map((cell, cIdx) => (
                          <td
                            key={cIdx}
                            className="px-3.5 py-2.5 text-[var(--text-secondary)]"
                          >
                            {renderInline(cell)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          case 'ul':
            return (
              <ul
                key={index}
                className="m-0 flex list-disc flex-col gap-2 pl-5 marker:text-[var(--text-dim)]"
              >
                {block.items.map((item, idx) => (
                  <li key={idx}>{renderInline(item)}</li>
                ))}
              </ul>
            );
          case 'ol':
            return (
              <ol
                key={index}
                className="m-0 flex list-decimal flex-col gap-2 pl-5 marker:font-mono marker:text-[13px] marker:text-[var(--text-dim)]"
              >
                {block.items.map((item, idx) => (
                  <li key={idx}>{renderInline(item)}</li>
                ))}
              </ol>
            );
        }
      })}
    </div>
  );
}
