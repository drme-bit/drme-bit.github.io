'use client';

import { useEffect, useRef } from 'react';

const COLS = 24;
const ROWS = 13;

// 8 vertices of a unit cube.
const VERTICES: [number, number, number][] = [
  [-1, -1, -1],
  [1, -1, -1],
  [1, 1, -1],
  [-1, 1, -1],
  [-1, -1, 1],
  [1, -1, 1],
  [1, 1, 1],
  [-1, 1, 1],
];

const EDGES: [number, number][] = [
  [0, 1], [1, 2], [2, 3], [3, 0],
  [4, 5], [5, 6], [6, 7], [7, 4],
  [0, 4], [1, 5], [2, 6], [3, 7],
];

function renderCube(ax: number, ay: number): string {
  const grid = Array.from({ length: ROWS }, () => Array<string>(COLS).fill(' '));
  const zbuf = Array.from({ length: ROWS }, () => Array<number>(COLS).fill(-Infinity));

  const cx = Math.cos(ax);
  const sx = Math.sin(ax);
  const cy = Math.cos(ay);
  const sy = Math.sin(ay);

  const projected = VERTICES.map(([vx, vy, vz]) => {
    const x1 = vx * cy + vz * sy;
    const z1 = -vx * sy + vz * cy;
    const y2 = vy * cx - z1 * sx;
    const z2 = vy * sx + z1 * cx;
    const dist = 3.4;
    const scale = 1 / (dist - z2);
    return {
      x: COLS / 2 + x1 * scale * 22,
      y: ROWS / 2 + y2 * scale * 11,
      z: z2,
    };
  });

  for (const [a, b] of EDGES) {
    const p1 = projected[a];
    const p2 = projected[b];
    const steps = 18;
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const x = Math.round(p1.x + (p2.x - p1.x) * t);
      const y = Math.round(p1.y + (p2.y - p1.y) * t);
      const z = p1.z + (p2.z - p1.z) * t;
      if (x < 0 || x >= COLS || y < 0 || y >= ROWS || z <= zbuf[y][x]) continue;
      zbuf[y][x] = z;
      if (i === 0 || i === steps) {
        grid[y][x] = '+';
      } else if (z > 0.25) {
        grid[y][x] = '#';
      } else if (z > -0.25) {
        grid[y][x] = ':';
      } else {
        grid[y][x] = '.';
      }
    }
  }

  return grid.map((row) => row.join('')).join('\n');
}

export function AsciiCube() {
  const preRef = useRef<HTMLPreElement>(null);

  useEffect(() => {
    const pre = preRef.current;
    if (!pre) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let ax = 0.55;
    let ay = 0.65;

    pre.textContent = renderCube(ax, ay);
    if (reduced) return;

    const timer = window.setInterval(() => {
      if (document.hidden) return;
      const overlay = pre.closest<HTMLElement>('[data-hero-overlay]');
      if (overlay?.dataset.heroHidden === 'true') return;
      ax += 0.035;
      ay += 0.055;
      pre.textContent = renderCube(ax, ay);
    }, 100);

    return () => window.clearInterval(timer);
  }, []);

  return (
    <pre
      ref={preRef}
      className="m-0 whitespace-pre font-mono leading-[1.05] text-[var(--text-secondary)]"
      style={{
        fontSize: 'var(--cube-size)',
        textShadow: '0 0 8px var(--bg), 0 0 14px var(--bg)',
      }}
    />
  );
}
