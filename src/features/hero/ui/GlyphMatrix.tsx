'use client';

import { useEffect, useRef } from 'react';

import { useTheme } from '@/app/providers/ThemeProvider';

interface GlyphMatrixProps {
  /** Code blocks that surface out of the noise at random places. Keep the array stable. */
  snippets?: string[];
  /** How many blocks are on the wall at once. */
  blocks?: number;
  glyphs?: string;
  /** Row height in px. Columns are narrower so that code reads naturally. */
  cellSize?: number;
  mutationRate?: number;
  interval?: number;
  className?: string;
}

// Catppuccin Mocha.
const COLORS = {
  keyword: '#cba6f7',
  string: '#a6e3a1',
  type: '#f9e2af',
  number: '#fab387',
  comment: '#6c7086',
};

const TOKEN =
  /(\/\/.*$)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`)|(@\w+|\b\d+(?:\.\d+)?\b)|\b(use|pub|struct|impl|fn|let|self|async|await|def|for|in|yield|public|private|final|class|return|export|function|const|if|local|end|float|int)\b|\b([A-Z]\w*)\b/g;

/** One color (or null for plain text) per character of a line. */
function colorize(line: string) {
  const colors: (string | null)[] = new Array(line.length).fill(null);
  for (const match of line.matchAll(TOKEN)) {
    const color = match[1]
      ? COLORS.comment
      : match[2]
        ? COLORS.string
        : match[3]
          ? COLORS.number
          : match[4]
            ? COLORS.keyword
            : COLORS.type;
    colors.fill(color, match.index, match.index + match[0].length);
  }
  return colors;
}

// Ticks (one tick = `interval` ms).
const DECODE = 45; // noise turns into letters
const HOLD = 90; // the code can be read
const ENCODE = 30; // letters turn back into noise
const SWITCH = 7; // how long a single character flickers before it settles
const SCRAMBLE = '#@8S$%&?=+*<>/\\|;:01';

// Screen areas (left, top, right, bottom as shares) that code should stay away from:
// the left headline/actions column and the bottom-right portrait.
const AVOID_DESKTOP = [
  { box: [0, 0.14, 0.62, 0.88], weight: 12 },
  { box: [0.64, 0.28, 1, 1], weight: 4 },
];

const AVOID_MOBILE = [
  { box: [0.05, 0.2, 0.95, 0.72], weight: 10 },
  { box: [0.1, 0.68, 1, 1], weight: 5 },
];

interface Block {
  snippet: number;
  col: number;
  row: number;
  width: number;
  height: number;
  born: number;
  /** For every character: the tick at which it becomes a letter, and at which it leaves. */
  enter: number[];
  leave: number[];
}

const overlap = (a: number[], b: number[]) =>
  Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) *
  Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]));

/**
 * A slowly mutating wall of glyphs. Code snippets live in the wall's own cells: they
 * surface out of the noise character by character, hold, and sink back into it.
 */
export function GlyphMatrix({
  snippets = [],
  blocks = 5,
  glyphs = '01.+*/<>={}[]#',
  cellSize = 20,
  mutationRate = 0.03,
  interval = 130,
  className = '',
}: GlyphMatrixProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const theme = useTheme().theme;

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const chars = Array.from(glyphs);
    const randomGlyph = () => chars[Math.floor(Math.random() * chars.length)];
    let activeCellSize = cellSize;
    let rowHeight = activeCellSize;
    const font = () =>
      `${Math.round(activeCellSize * 0.82)}px ${getComputedStyle(canvas).fontFamily}`;
    // One column is exactly one character wide, so code reads like normal text.
    let colWidth = activeCellSize * 0.5;

    const parsed = snippets.map((code) => {
      const lines = code.split('\n').map((text) => ({ text, colors: colorize(text) }));
      return {
        lines,
        length: code.length,
        width: Math.max(...lines.map((line) => line.text.length)),
      };
    });

    let cols = 0;
    let rows = 0;
    let grid: string[] = [];
    let tick = 0;
    let live: (Block | null)[] = [];
    // Tick at which each slot may show its next block, so they don't move in step.
    let readyAt: number[] = [];
    let lastShown = -1;
    const pointer = { x: -9999, y: -9999, active: false };

    const screenSize = () => {
      const area = canvas.closest<HTMLElement>('[data-hero-overlay]');
      return {
        width: area?.clientWidth ?? window.innerWidth,
        height: area?.clientHeight ?? window.innerHeight,
      };
    };

    /** A random free snippet at the best of many random places. */
    const spawn = (): Block | null => {
      const screen = screenSize();
      const isMobile = screen.width < 768;
      const screenCols = Math.floor(screen.width / colWidth);
      const screenRows = Math.floor(screen.height / rowHeight);
      const busy = new Set(live.map((block) => block?.snippet));
      const free = parsed
        .map((_, i) => i)
        .filter((i) => !busy.has(i) && i !== lastShown && parsed[i].width < screenCols - 2);
      if (!free.length) return null;
      const snippet = free[Math.floor(Math.random() * free.length)];
      const { width, lines, length } = parsed[snippet];
      const maxCol = Math.max(1, screenCols - width - 2);
      const maxRow = Math.max(1, screenRows - lines.length - 2);
      const avoidZones = isMobile ? AVOID_MOBILE : AVOID_DESKTOP;

      let best = { col: 1, row: 1, cost: Infinity };
      for (let attempt = 0; attempt < 80; attempt += 1) {
        const col = 1 + Math.floor(Math.random() * maxCol);
        const row = 1 + Math.floor(Math.random() * maxRow);
        const box = [col, row, col + width, row + lines.length];
        let cost = Math.random() * 4;
        for (const zone of avoidZones) {
          const [l, t, r, b] = zone.box;
          cost +=
            overlap(box, [l * screenCols, t * screenRows, r * screenCols, b * screenRows]) *
            zone.weight;
        }
        for (const other of live) {
          if (!other) continue;
          // Padded, so two blocks never touch.
          cost +=
            overlap(box, [
              other.col - 4,
              other.row - 2,
              other.col + other.width + 4,
              other.row + other.height + 2,
            ]) * 20;
        }
        if (cost < best.cost) best = { col, row, cost };
      }

      lastShown = snippet;
      return {
        snippet,
        col: best.col,
        row: best.row,
        width,
        height: lines.length,
        born: tick,
        enter: Array.from({ length }, () => SWITCH + Math.random() * (DECODE - SWITCH)),
        leave: Array.from({ length }, () => DECODE + HOLD + Math.random() * (ENCODE - SWITCH)),
      };
    };

    const draw = () => {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      const ink = getComputedStyle(canvas).getPropertyValue('--text').trim() || '#f0eeeb';

      context.clearRect(0, 0, width, height);
      context.font = font();
      context.textAlign = 'center';
      context.textBaseline = 'middle';

      // Cells taken by code, keyed by grid index.
      const written = new Map<number, { char: string; color: string; alpha: number }>();
      const activeBlocks = screenSize().width >= 768 ? blocks : Math.min(2, blocks);

      for (let slot = 0; slot < activeBlocks; slot += 1) {
        let block = live[slot];
        if (block && tick - block.born > DECODE + HOLD + ENCODE) {
          live[slot] = null;
          block = null;
          readyAt[slot] = tick + 8 + Math.floor(Math.random() * 22);
        }
        if (!block) {
          if (tick < (readyAt[slot] ?? slot * 22)) continue;
          block = spawn();
          live[slot] = block;
          if (!block) continue;
        }

        const age = reduced ? DECODE : tick - block.born;
        let n = 0;
        parsed[block.snippet].lines.forEach((line, lineIndex) => {
          const row = block.row + lineIndex;
          for (let i = 0; i < line.text.length; i += 1, n += 1) {
            const col = block.col + i;
            if (row >= rows || col >= cols || line.text[i] === ' ') continue;
            const enter = reduced ? 0 : block.enter[n];
            const leave = block.leave[n];
            const settled = age >= enter && age < leave;
            const switching =
              (age >= enter - SWITCH && age < enter) || (age >= leave && age < leave + SWITCH);
            if (!settled && !switching) continue;
            written.set(row * cols + col, {
              char: settled
                ? line.text[i]
                : SCRAMBLE[Math.floor(Math.random() * SCRAMBLE.length)],
              color: settled ? (line.colors[i] ?? ink) : ink,
              alpha: settled ? 0.76 : 0.38,
            });
          }
        });
      }

      const spotlightRadius = 140;
      const spotlightRadiusSq = spotlightRadius * spotlightRadius;

      for (let row = 0; row < rows; row += 1) {
        for (let col = 0; col < cols; col += 1) {
          const index = row * cols + col;
          const code = written.get(index);
          const cx = (col + 0.5) * colWidth;
          const cy = (row + 0.5) * rowHeight;

          let alpha = code?.alpha ?? 0.07;
          if (!code && pointer.active) {
            const dx = cx - pointer.x;
            const dy = cy - pointer.y;
            const distSq = dx * dx + dy * dy;
            if (distSq < spotlightRadiusSq) {
              const falloff = 1 - Math.sqrt(distSq) / spotlightRadius;
              alpha = 0.07 + falloff * falloff * 0.24;
            }
          }

          context.fillStyle = code?.color ?? ink;
          context.globalAlpha = alpha;
          context.fillText(code?.char ?? grid[index], cx, cy);
        }
      }
      context.globalAlpha = 1;
    };

    const resize = () => {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      activeCellSize = width < 768 ? Math.max(12, cellSize - 3) : cellSize;
      rowHeight = activeCellSize;
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.round(width * ratio));
      canvas.height = Math.max(1, Math.round(height * ratio));
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      context.font = font();
      colWidth = context.measureText('M').width || activeCellSize * 0.5;
      cols = Math.ceil(width / colWidth);
      rows = Math.ceil(height / rowHeight);
      grid = Array.from({ length: cols * rows }, randomGlyph);
      live = [];
      readyAt = [];
      draw();
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      const overlay = canvas.closest<HTMLElement>('[data-hero-overlay]');
      if (overlay?.dataset.heroHidden === 'true') return;
      const rect = canvas.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
      pointer.active = true;
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerleave', onPointerLeave);

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    // Measure again once the web font has loaded.
    document.fonts.ready.then(resize);

    const timer = reduced
      ? undefined
      : window.setInterval(() => {
          if (document.hidden) return;
          const overlay = canvas.closest<HTMLElement>('[data-hero-overlay]');
          if (overlay?.dataset.heroHidden === 'true') return;
          tick += 1;
          if (tick % 2 === 0) {
            for (let i = 0; i < grid.length; i += 1) {
              if (Math.random() < mutationRate) grid[i] = randomGlyph();
            }
          }
          draw();
        }, interval);

    return () => {
      observer.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerleave', onPointerLeave);
      if (timer !== undefined) window.clearInterval(timer);
    };
  }, [snippets, blocks, glyphs, cellSize, mutationRate, interval, theme]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`block h-full w-full font-mono ${className}`}
    />
  );
}
