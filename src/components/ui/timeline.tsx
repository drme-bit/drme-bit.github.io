"use client";

import { useScroll, useTransform, motion } from "motion/react";
import React, { useEffect, useRef, useState } from "react";

interface TimelineEntry {
  title: string;
  content: React.ReactNode;
}

export const Timeline = ({ data }: { data: TimelineEntry[] }) => {
  const ref = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState(0);

  useEffect(() => {
    if (!ref.current) return;
    const measure = () => {
      const rect = ref.current?.getBoundingClientRect();
      if (rect) setHeight(rect.height);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, [ref]);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start 10%", "end 50%"],
  });

  const heightTransform = useTransform(scrollYProgress, [0, 1], [0, height]);
  const opacityTransform = useTransform(scrollYProgress, [0, 0.1], [0, 1]);

  return (
    <div
      className="@container/timeline w-full bg-transparent font-sans"
      ref={containerRef}
    >
      <div className="mx-auto w-full max-w-none px-5 pb-7 pt-10 sm:px-6 md:px-0 md:pb-10 md:pt-14">
        <div className="mb-4 flex items-end gap-3.5">
          <h2 className="m-0 max-w-4xl text-3xl font-semibold tracking-[-0.04em] text-[var(--text)] md:text-5xl">
            <span className="relative inline-block">
              Experience
              <svg
                aria-hidden="true"
                viewBox="0 0 220 16"
                fill="none"
                preserveAspectRatio="none"
                className="pointer-events-none absolute -bottom-1.5 left-0 h-[10px] w-full text-[var(--text)] opacity-60"
              >
                <path
                  d="M3 10 C 60 3, 152 3, 217 9 M 24 14 C 84 10, 154 10, 198 13"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
              </svg>
            </span>{' '}
            &amp; background
          </h2>
          {/* Hand-drawn timeline trail + milestone star doodle */}
          <svg
            aria-hidden="true"
            viewBox="0 0 56 36"
            fill="none"
            className="pointer-events-none mb-1 hidden h-8 w-12 shrink-0 text-[var(--text-dim)] sm:block"
          >
            <path
              d="M4 28 C 12 28, 12 16, 21 16 C 30 16, 28 24, 37 22 C 42 21, 45 16, 47 11"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeDasharray="3.5 3.5"
            />
            <circle cx="4" cy="28" r="2.2" fill="currentColor" opacity="0.6" />
            <path
              d="M48 4 L49.4 8.2 L53.5 9.5 L49.4 10.8 L48 15 L46.6 10.8 L42.5 9.5 L46.6 8.2 Z"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
          </svg>
        </div>
        <p className="max-w-[48ch] text-sm leading-6 text-[var(--text-secondary)] md:text-base">
          Roles, teams and shipped work — freelance, game servers and
          full-stack apps.
        </p>
      </div>

      <div ref={ref} className="relative mx-auto w-full max-w-none pb-12 md:pb-20">
        {data.map((item, index) => (
          <div
            key={index}
            id={`timeline-entry-${index}`}
            className="flex scroll-mt-20 justify-start pt-4 @[900px]/timeline:scroll-mt-36 @[900px]/timeline:gap-8 @[900px]/timeline:pt-16"
          >
            <div className="sticky top-40 z-40 flex max-w-xs flex-col items-center self-start @[900px]/timeline:w-[22%] @[900px]/timeline:shrink-0 @[900px]/timeline:flex-row @[900px]/timeline:max-w-none">
              <div className="absolute left-0 flex h-10 w-10 items-center justify-center rounded-full bg-[var(--bg)] md:left-0">
                <div className="h-3 w-3 rounded-full border border-[var(--border)] bg-[var(--bg-elevated)] md:left-3" />
              </div>
              <h3 className="hidden text-xl font-semibold tracking-[-0.045em] text-[var(--text-dim)] @[900px]/timeline:block @[900px]/timeline:pl-16 @[900px]/timeline:text-3xl">
                {item.title}
              </h3>
            </div>

            <div className="@container/timeline-entry relative w-full min-w-0 pr-1 pl-11 sm:pr-3 sm:pl-14 @[900px]/timeline:flex-1 @[900px]/timeline:pr-4 @[900px]/timeline:pl-4">
              <h3 className="mb-3 block text-left text-xl font-semibold tracking-[-0.04em] text-[var(--text-dim)] sm:mb-4 sm:text-2xl @[900px]/timeline:hidden">
                {item.title}
              </h3>
              {item.content}{" "}
            </div>
          </div>
        ))}
        <div
          style={{
            height: height + "px",
          }}
          className="absolute top-0 left-5 w-px overflow-hidden bg-[var(--border)] [mask-image:linear-gradient(to_bottom,transparent_0%,black_10%,black_90%,transparent_100%)] [-webkit-mask-image:linear-gradient(to_bottom,transparent_0%,black_10%,black_90%,transparent_100%)] md:left-5"
        >
          <motion.div
            style={{
              height: heightTransform,
              opacity: opacityTransform,
            }}
            className="absolute inset-x-0 top-0 w-px rounded-full bg-[var(--accent)]"
          />
        </div>
      </div>
    </div>
  );
};
