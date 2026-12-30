export default function ProjectsHero() {
  return (
    <header className="grid items-end gap-6 pb-8 md:gap-10 md:pb-10 lg:grid-cols-[minmax(0,1fr)_minmax(260px,0.55fr)]">
      <div>
        <div className="mb-4 flex items-center gap-2">
          <p className="m-0 text-[0.82rem] font-medium text-[var(--text-dim)]">Selected work</p>
          {/* Tiny hand-drawn spark */}
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            width="15"
            height="15"
            fill="none"
            className="text-[var(--text-dim)]"
          >
            <path
              d="M12 2 C12.4 8, 12.2 16, 12 22 M2 12 C8 11.6, 16 12.3, 22 12 M5.5 5.5 L18.5 18.5 M18.5 5.5 L5.5 18.5"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </svg>
        </div>

        <h2
          id="projects-heading"
          className="m-0 max-w-[15ch] font-display text-[clamp(2.8rem,7vw,6rem)] font-semibold leading-[0.96] tracking-[-0.075em] text-[var(--text)]"
        >
          Built to be{' '}
          <span className="relative inline-block">
            used.
            {/* Hand-drawn organic oval/circle around "used." */}
            <svg
              aria-hidden="true"
              viewBox="0 0 260 110"
              fill="none"
              preserveAspectRatio="none"
              className="pointer-events-none absolute -inset-x-3 -inset-y-1.5 h-[calc(100%+14px)] w-[calc(100%+24px)] text-[var(--text)] opacity-65"
            >
              <path
                d="M28 20 C 88 4, 212 6, 244 36 C 262 56, 246 92, 186 102 C 112 112, 24 100, 12 64 C 4 40, 32 14, 108 10"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
            </svg>
          </span>
        </h2>
      </div>

      <div className="flex items-end justify-between gap-6 lg:pb-1">
        <div className="flex items-end gap-3">
          <p className="m-0 max-w-[38ch] text-[0.92rem] leading-[1.7] text-[var(--text-secondary)]">
            A selection of products, tools, and game systems shaped by real use.
          </p>
          {/* Hand-drawn curved arrow pointing down to the projects */}
          <svg
            aria-hidden="true"
            viewBox="0 0 38 48"
            width="30"
            height="38"
            fill="none"
            className="hidden shrink-0 translate-y-2 text-[var(--text-dim)] sm:block"
          >
            <path
              d="M6 4 C 24 8, 28 24, 22 42 M 14 34 C 18 38, 20 41, 22 43 C 25 40, 29 37, 33 34"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </div>
    </header>
  );
}
