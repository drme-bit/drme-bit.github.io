'use client';

import { useEffect, useRef } from 'react';

const COLS = 36;
const ROWS = 18;
const R1 = 1;
const R2 = 2;
const K2 = 5.2;
const K1_X = 24;
const K1_Y = 12;
const SHADE = '.,-~:;=!*#$@';

/** Classic donut.c 3D torus projection with z-buffer and Lambertian shading. */
function renderDonut(a: number, b: number): string {
  const size = COLS * ROWS;
  const output = new Array<string>(size).fill(' ');
  const zbuf = new Float32Array(size);

  const cosA = Math.cos(a);
  const sinA = Math.sin(a);
  const cosB = Math.cos(b);
  const sinB = Math.sin(b);

  for (let theta = 0; theta < Math.PI * 2; theta += 0.1) {
    const cosT = Math.cos(theta);
    const sinT = Math.sin(theta);

    for (let phi = 0; phi < Math.PI * 2; phi += 0.04) {
      const cosP = Math.cos(phi);
      const sinP = Math.sin(phi);

      const circleX = R2 + R1 * cosT;
      const circleY = R1 * sinT;

      const x = circleX * (cosB * cosP + sinA * sinB * sinP) - circleY * cosA * sinB;
      const y = circleX * (sinB * cosP - sinA * cosB * sinP) + circleY * cosA * cosB;
      const z = K2 + cosA * circleX * sinP + circleY * sinA;
      const ooz = 1 / z;

      const xp = Math.floor(COLS / 2 + K1_X * ooz * x);
      const yp = Math.floor(ROWS / 2 - K1_Y * ooz * y);

      if (xp < 0 || xp >= COLS || yp < 0 || yp >= ROWS) continue;

      const lum =
        cosP * cosT * sinB -
        cosA * cosT * sinP -
        sinA * sinT +
        cosB * (cosA * sinT - cosT * sinA * sinP);

      const idx = xp + COLS * yp;
      if (ooz > zbuf[idx]) {
        zbuf[idx] = ooz;
        const shadeIdx = Math.max(0, Math.min(SHADE.length - 1, Math.floor(lum * 8)));
        output[idx] = lum > 0 ? SHADE[shadeIdx] : '.';
      }
    }
  }

  let result = '';
  for (let row = 0; row < ROWS; row += 1) {
    result += output.slice(row * COLS, (row + 1) * COLS).join('');
    if (row < ROWS - 1) result += '\n';
  }
  return result;
}

export function AsciiDonut() {
  const preRef = useRef<HTMLPreElement>(null);
  const boostRef = useRef(false);

  useEffect(() => {
    const pre = preRef.current;
    if (!pre) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let a = 0.72;
    let b = 0.45;

    pre.textContent = renderDonut(a, b);
    if (reduced) return;

    const timer = window.setInterval(() => {
      if (document.hidden) return;
      const overlay = pre.closest<HTMLElement>('[data-hero-overlay]');
      if (overlay?.dataset.heroHidden === 'true') return;
      const mul = boostRef.current ? 2.1 : 1;
      a += 0.055 * mul;
      b += 0.032 * mul;
      pre.textContent = renderDonut(a, b);
    }, 60);

    return () => window.clearInterval(timer);
  }, []);

  return (
    <pre
      ref={preRef}
      aria-hidden="true"
      title="donut.c"
      onMouseEnter={() => {
        boostRef.current = true;
      }}
      onMouseLeave={() => {
        boostRef.current = false;
      }}
      className="pointer-events-auto m-0 cursor-default whitespace-pre font-mono text-[clamp(6.5px,0.72cqi,8.5px)] leading-[1.02] text-[var(--text-dim)] opacity-85 transition-opacity duration-200 select-none hover:text-[var(--text)] hover:opacity-100"
      style={{
        textShadow: '0 0 10px var(--bg), 0 0 16px var(--bg)',
      }}
    />
  );
}
