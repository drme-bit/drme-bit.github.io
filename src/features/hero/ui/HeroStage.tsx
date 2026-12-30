'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import { profile } from '@/entities/profile';
import {
  HTML_CODE,
  JAVA_CODE,
  PYTHON_CODE,
  GPUI_CODE,
  BURN_CODE,
  TS_HOOK_CODE,
  SHADER_CODE,
  LUA_CODE,
  SHELL_CODE,
} from './HeroLayers';
import { GlyphMatrix } from './GlyphMatrix';
import { AsciiCube } from './AsciiCube';
import { AsciiDonut } from './AsciiDonut';

gsap.registerPlugin(ScrollTrigger);

const SNIPPETS = [
  HTML_CODE,
  JAVA_CODE,
  PYTHON_CODE,
  GPUI_CODE,
  BURN_CODE,
  TS_HOOK_CODE,
  SHADER_CODE,
  LUA_CODE,
  SHELL_CODE,
];

function AsciiPortrait({ art }: { art: string }) {
  const lines = art
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((line) => line.trimEnd());
  while (lines.length && !lines[0]) lines.shift();
  while (lines.length && !lines[lines.length - 1]) lines.pop();
  if (!lines.length) return null;

  const indent = Math.min(
    ...lines.filter(Boolean).map((line) => line.length - line.trimStart().length),
  );
  const rows = lines.map((line) => line.slice(indent));
  const cols = Math.max(...rows.map((line) => line.length));

  return (
    <pre
      className="m-0 whitespace-pre font-mono leading-[1.02] text-[var(--text)]"
      style={{
        fontSize: `var(--portrait-size, min(${46 / (rows.length * 1.02)}svh, ${84 / (cols * 0.6)}cqi))`,
        textShadow: '0 0 8px var(--bg)',
      }}
    >
      {rows.join('\n')}
    </pre>
  );
}

export function HeroStage({ front }: { front: ReactNode }) {
  const stage = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const context = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('[data-speed]').forEach((layer) => {
        gsap.to(layer, {
          y: () => -window.innerHeight * Number(layer.dataset.speed),
          ease: 'none',
          scrollTrigger: {
            start: 0,
            end: () => window.innerHeight,
            scrub: true,
            invalidateOnRefresh: true,
          },
        });
      });
    }, stage);

    ScrollTrigger.refresh();

    // Subtle cursor depth parallax on the glyph wall and portrait only — keeps typography crisp.
    let removePointer: (() => void) | undefined;
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches && stage.current) {
      const depthTargets = Array.from(stage.current.querySelectorAll<HTMLElement>('[data-depth]')).map(
        (el) => ({
          depth: Number(el.dataset.depth),
          setX: gsap.quickTo(el, 'x', { duration: 0.9, ease: 'power3.out' }),
          setY: gsap.quickTo(el, 'y', { duration: 0.9, ease: 'power3.out' }),
        }),
      );

      const onMove = (event: PointerEvent) => {
        if (event.pointerType !== 'mouse') return;
        const overlay = stage.current?.closest<HTMLElement>('[data-hero-overlay]');
        if (overlay?.dataset.heroHidden === 'true') return;
        const nx = event.clientX / window.innerWidth - 0.5;
        const ny = event.clientY / window.innerHeight - 0.5;
        for (const item of depthTargets) {
          item.setX(-nx * item.depth);
          item.setY(-ny * item.depth);
        }
      };

      window.addEventListener('pointermove', onMove, { passive: true });
      removePointer = () => window.removeEventListener('pointermove', onMove);
    }

    return () => {
      removePointer?.();
      context.revert();
    };
  }, []);

  return (
    <div ref={stage} className="pointer-events-none absolute inset-0 isolate overflow-hidden">
      {/* Subtle radial depth */}
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background: `
            radial-gradient(ellipse 46% 44% at 72% 58%,
              color-mix(in srgb, var(--accent-secondary) 5%, transparent), transparent 100%),
            radial-gradient(ellipse 90% 80% at 50% 50%,
              transparent 36%, var(--bg) 100%)
          `,
        }}
      />

      <div data-hero-backdrop="" className="absolute inset-0">
        {/* Glyph wall: subdued and cleared behind the left editorial column */}
        <div
          aria-hidden="true"
          data-depth="8"
          className="absolute inset-x-0 top-[-2%] h-[138%]"
          style={{
            maskImage: 'radial-gradient(ellipse 58% 66% at 28% 50%, transparent 18%, black 74%)',
            WebkitMaskImage:
              'radial-gradient(ellipse 58% 66% at 28% 50%, transparent 18%, black 74%)',
          }}
        >
          <div data-speed="0.12" className="h-full w-full">
            <GlyphMatrix snippets={SNIPPETS} blocks={4} />
          </div>
        </div>

        {/* 3D spinning ASCII donut in upper-left, on the same parallax/scroll layer as the cube & portrait */}
        <div
          data-depth="14"
          className="pointer-events-none absolute top-[clamp(16px,3svh,32px)] left-[clamp(20px,5cqi,64px)] z-10 hidden sm:block"
        >
          <div data-speed="0.65">
            <AsciiDonut />
          </div>
        </div>

        {/* Single ambient accent: rotating ASCII cube in upper-right */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-[clamp(16px,4svh,36px)] right-[clamp(16px,3cqi,40px)] opacity-55 [--cube-size:clamp(5.5px,1.3cqi,8px)] @[760px]:[--cube-size:clamp(6.5px,0.95svh,9.5px)]"
        >
          <div data-speed="0.65">
            <AsciiCube />
          </div>
        </div>

        {/* Primary visual subject: ASCII portrait anchored bottom-right */}
        <div
          aria-hidden="true"
          data-depth="20"
          className="pointer-events-none absolute right-[-4cqi] bottom-0 opacity-25 [mask-image:linear-gradient(to_bottom,transparent_0%,black_30%)] @[760px]:right-[-2cqi] @[760px]:opacity-90 @[760px]:[mask-image:none] @[760px]:[--portrait-size:min(0.88svh,0.62cqi,7.8px)] @[1080px]:right-0"
        >
          <div data-speed="0.85">
            <AsciiPortrait art={profile.asciiPortrait} />
          </div>
        </div>

        {/* Foreground editorial column: name, role, actions */}
        <div className="relative z-10 flex h-full w-full items-center">
          <div data-speed="0.24" className="w-full">
            {front}
          </div>
        </div>
      </div>

      {/* Soft edge vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at center, transparent 52%, color-mix(in srgb, var(--bg) 42%, transparent) 100%)',
        }}
      />
    </div>
  );
}
