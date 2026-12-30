'use client';

import Image from 'next/image';
import { IsometricRack, type RackUnit } from '@/components/ui/isometric-rack';
import { useTheme } from '@/app/providers/ThemeProvider';
import {
  DiJava,
  FaAws,
  SiCplusplus,
  SiCursor,
  SiDocker,
  SiGit,
  SiGithub,
  SiGo,
  SiGraphql,
  SiJenkins,
  SiJetbrains,
  SiLinear,
  SiLinux,
  SiLuau,
  SiMongodb,
  SiNextdotjs,
  SiNodedotjs,
  SiPostgresql,
  SiPython,
  SiReact,
  SiRedis,
  SiRust,
  SiSharp,
  SiSpringboot,
  SiThreedotjs,
  SiTypescript,
  SiVault,
  SiVite,
  SiWebgpu,
  SiZedindustries,
} from '@/shared/ui/Icon';

const ICON_SIZE = 24;

const ClaudeMark = () => (
  <svg viewBox="0 0 256 257" width={ICON_SIZE} height={ICON_SIZE} aria-hidden="true">
    <path
      fill="#d97757"
      d="m50.228 170.321l50.357-28.257l.843-2.463l-.843-1.361h-2.462l-8.426-.518l-28.775-.778l-24.952-1.037l-24.175-1.296l-6.092-1.297L0 125.796l.583-3.759l5.12-3.434l7.324.648l16.202 1.101l24.304 1.685l17.629 1.037l26.118 2.722h4.148l.583-1.685l-1.426-1.037l-1.101-1.037l-25.147-17.045l-27.22-18.017l-14.258-10.37l-7.713-5.25l-3.888-4.925l-1.685-10.758l7-7.713l9.397.649l2.398.648l9.527 7.323l20.35 15.75L94.817 91.9l3.889 3.24l1.555-1.102l.195-.777l-1.75-2.917l-14.453-26.118l-15.425-26.572l-6.87-11.018l-1.814-6.61c-.648-2.723-1.102-4.991-1.102-7.778l7.972-10.823L71.42 0l10.63 1.426l4.472 3.888l6.61 15.101l10.694 23.786l16.591 32.34l4.861 9.592l2.592 8.879l.973 2.722h1.685v-1.556l1.36-18.211l2.528-22.36l2.463-28.776l.843-8.1l4.018-9.722l7.971-5.25l6.222 2.981l5.12 7.324l-.713 4.73l-3.046 19.768l-5.962 30.98l-3.889 20.739h2.268l2.593-2.593l10.499-13.934l17.628-22.036l7.778-8.749l9.073-9.657l5.833-4.601h11.018l8.1 12.055l-3.628 12.443l-11.342 14.388l-9.398 12.184l-13.48 18.147l-8.426 14.518l.778 1.166l2.01-.194l30.46-6.481l16.462-2.982l19.637-3.37l8.88 4.148l.971 4.213l-3.5 8.62l-20.998 5.184l-24.628 4.926l-36.682 8.685l-.454.324l.519.648l16.526 1.555l7.065.389h17.304l32.21 2.398l8.426 5.574l5.055 6.805l-.843 5.184l-12.962 6.611l-17.498-4.148l-40.83-9.721l-14-3.5h-1.944v1.167l11.666 11.406l21.387 19.314l26.767 24.887l1.36 6.157l-3.434 4.86l-3.63-.518l-23.526-17.693l-9.073-7.972l-20.545-17.304h-1.36v1.814l4.73 6.935l25.017 37.59l1.296 11.536l-1.814 3.76l-6.481 2.268l-7.13-1.297l-14.647-20.544l-15.1-23.138l-12.185-20.739l-1.49.843l-7.194 77.448l-3.37 3.953l-7.778 2.981l-6.48-4.925l-3.436-7.972l3.435-15.749l4.148-20.544l3.37-16.333l3.046-20.285l1.815-6.74l-.13-.454l-1.49.194l-15.295 20.999l-23.267 31.433l-18.406 19.702l-4.407 1.75l-7.648-3.954l.713-7.064l4.277-6.286l25.47-32.405l15.36-20.092l9.917-11.6l-.065-1.686h-.583L44.07 198.125l-12.055 1.555l-5.185-4.86l.648-7.972l2.463-2.593l20.35-13.999z"
    />
  </svg>
);

const OpenaiMark = () => (
  <svg
    viewBox="0 0 256 260"
    width={ICON_SIZE}
    height={ICON_SIZE}
    fill="currentColor"
    aria-hidden="true"
  >
    <path d="M239.184 106.203a64.72 64.72 0 0 0-5.576-53.103C219.452 28.459 191 15.784 163.213 21.74A65.586 65.586 0 0 0 52.096 45.22a64.72 64.72 0 0 0-43.23 31.36c-14.31 24.602-11.061 55.634 8.033 76.74a64.67 64.67 0 0 0 5.525 53.102c14.174 24.65 42.644 37.324 70.446 31.36a64.72 64.72 0 0 0 48.754 21.744c28.481.025 53.714-18.361 62.414-45.481a64.77 64.77 0 0 0 43.229-31.36c14.137-24.558 10.875-55.423-8.083-76.483m-97.56 136.338a48.4 48.4 0 0 1-31.105-11.255l1.535-.87l51.67-29.825a8.6 8.6 0 0 0 4.247-7.367v-72.85l21.845 12.636c.218.111.37.32.409.563v60.367c-.056 26.818-21.783 48.545-48.601 48.601M37.158 197.93a48.35 48.35 0 0 1-5.781-32.589l1.534.921l51.722 29.826a8.34 8.34 0 0 0 8.441 0l63.181-36.425v25.221a.87.87 0 0 1-.358.665l-52.335 30.184c-23.257 13.398-52.97 5.431-66.404-17.803M23.549 85.38a48.5 48.5 0 0 1 25.58-21.333v61.39a8.29 8.29 0 0 0 4.195 7.316l62.874 36.272l-21.845 12.636a.82.82 0 0 1-.767 0L41.353 151.53c-23.211-13.454-31.171-43.144-17.804-66.405zm179.466 41.695l-63.08-36.63L161.73 77.86a.82.82 0 0 1 .768 0l52.233 30.184a48.6 48.6 0 0 1-7.316 87.635v-61.391a8.54 8.54 0 0 0-4.4-7.213m21.742-32.69l-1.535-.922l-51.619-30.081a8.39 8.39 0 0 0-8.492 0L99.98 99.808V74.587a.72.72 0 0 1 .307-.665l52.233-30.133a48.652 48.652 0 0 1 72.236 50.391zM88.061 139.097l-21.845-12.585a.87.87 0 0 1-.41-.614V65.685a48.652 48.652 0 0 1 79.757-37.346l-1.535.87l-51.67 29.825a8.6 8.6 0 0 0-4.246 7.367zm11.868-25.58L128.067 97.3l28.188 16.218v32.434l-28.086 16.218l-28.188-16.218z" />
  </svg>
);

const GeminiMark = () => (
  <svg viewBox="0 0 16 16" width={ICON_SIZE} height={ICON_SIZE} aria-hidden="true">
    <path
      fill="#448aff"
      d="M15 8.014A7.457 7.457 0 0 0 8.014 15h-.028A7.456 7.456 0 0 0 1 8.014v-.028A7.456 7.456 0 0 0 7.986 1h.028A7.457 7.457 0 0 0 15 7.986z"
    />
  </svg>
);

const GpuiMark = () => (
  <svg viewBox="0 0 24 24" width={ICON_SIZE} height={ICON_SIZE} fill="none" aria-hidden="true">
    <rect x="3" y="3" width="18" height="18" rx="3.5" stroke="#084ccf" strokeWidth="1.8" />
    <path
      d="M13.5 6.5 L8.5 13 H12.2 L10.5 17.5 L15.5 11 H11.8 L13.5 6.5 Z"
      fill="#084ccf"
      stroke="#084ccf"
      strokeWidth="0.6"
      strokeLinejoin="round"
    />
  </svg>
);

const RACK_UNITS: RackUnit[] = [
  {
    title: 'Infra & Data',
    ledColor: '#38bdf8',
    marks: [
      { label: 'Linux', icon: <SiLinux size={ICON_SIZE} style={{ color: '#ca9a00' }} /> },
      { label: 'Docker', icon: <SiDocker size={ICON_SIZE} style={{ color: '#2496ed' }} /> },
      { label: 'AWS', icon: <FaAws size={ICON_SIZE + 2} style={{ color: '#ff9900' }} /> },
      { label: 'PostgreSQL', icon: <SiPostgresql size={ICON_SIZE} style={{ color: '#4169e1' }} /> },
      { label: 'MongoDB', icon: <SiMongodb size={ICON_SIZE} style={{ color: '#47a248' }} /> },
      { label: 'Redis', icon: <SiRedis size={ICON_SIZE} style={{ color: '#dc382d' }} /> },
      { label: 'Vault', icon: <SiVault size={ICON_SIZE} style={{ color: '#ffd814' }} /> },
      { label: 'Git', icon: <SiGit size={ICON_SIZE} style={{ color: '#f05032' }} /> },
    ],
  },
  {
    title: 'Systems & Logic',
    ledColor: '#f97316',
    marks: [
      { label: 'Rust', icon: <SiRust size={ICON_SIZE} style={{ color: '#e44d26' }} /> },
      { label: 'C/C++', icon: <SiCplusplus size={ICON_SIZE} style={{ color: '#00599c' }} /> },
      { label: 'C#', icon: <SiSharp size={ICON_SIZE} style={{ color: '#512bd4' }} /> },
      { label: 'Java', icon: <DiJava size={ICON_SIZE + 4} style={{ color: '#ea2d2e' }} /> },
      { label: 'Spring Boot', icon: <SiSpringboot size={ICON_SIZE} style={{ color: '#6db33f' }} /> },
      { label: 'Go', icon: <SiGo size={ICON_SIZE + 2} style={{ color: '#0095b6' }} /> },
      { label: 'Node.js', icon: <SiNodedotjs size={ICON_SIZE} style={{ color: '#4b8b3b' }} /> },
      { label: 'Python', icon: <SiPython size={ICON_SIZE} style={{ color: '#3776ab' }} /> },
      { label: 'GraphQL', icon: <SiGraphql size={ICON_SIZE} style={{ color: '#e10098' }} /> },
      { label: 'Luau', icon: <SiLuau size={ICON_SIZE} style={{ color: '#00a2ff' }} /> },
    ],
  },
  {
    title: 'UI & Graphics',
    ledColor: '#34d399',
    marks: [
      { label: 'TypeScript', icon: <SiTypescript size={ICON_SIZE} style={{ color: '#3178c6' }} /> },
      { label: 'React', icon: <SiReact size={ICON_SIZE} style={{ color: '#087ea4' }} /> },
      { label: 'Next.js', icon: <SiNextdotjs size={ICON_SIZE} /> },
      { label: 'Vite', icon: <SiVite size={ICON_SIZE} style={{ color: '#646cff' }} /> },
      { label: 'Three.js', icon: <SiThreedotjs size={ICON_SIZE} /> },
      { label: 'WebGPU', icon: <SiWebgpu size={ICON_SIZE} style={{ color: '#005a9c' }} /> },
      { label: 'GPUI', icon: <GpuiMark /> },
    ],
  },
  {
    title: 'AI Tandem',
    ledColor: '#d97757',
    marks: [
      { label: 'Claude', icon: <ClaudeMark /> },
      { label: 'OpenAI', icon: <OpenaiMark /> },
      { label: 'Gemini', icon: <GeminiMark /> },
      { label: 'Cursor', icon: <SiCursor size={ICON_SIZE} /> },
    ],
  },
  {
    title: 'IDEs & Ship',
    ledColor: '#a78bfa',
    marks: [
      { label: 'JetBrains', icon: <SiJetbrains size={ICON_SIZE} /> },
      { label: 'Zed', icon: <SiZedindustries size={ICON_SIZE} /> },
      { label: 'Jenkins', icon: <SiJenkins size={ICON_SIZE} style={{ color: '#d24939' }} /> },
      { label: 'GitHub', icon: <SiGithub size={ICON_SIZE} /> },
      { label: 'Linear', icon: <SiLinear size={ICON_SIZE} style={{ color: '#5e6ad2' }} /> },
    ],
  },
];

function HandDrawnNote({ className = '' }: { className?: string }) {
  return (
    <div
      className={`relative w-fit max-w-[260px] select-none ${className}`}
      style={{
        fontFamily: "'Bradley Hand', 'Segoe Print', 'Marker Felt', 'Chalkboard SE', cursive",
      }}
    >
      {/* Hand-drawn ink speech bubble frame */}
      <svg
        aria-hidden="true"
        viewBox="0 0 280 132"
        fill="none"
        className="pointer-events-none absolute -inset-x-3 -inset-y-2 h-[calc(100%+26px)] w-[calc(100%+24px)] text-[var(--text)]"
        preserveAspectRatio="none"
      >
        <path
          d="M22 14 C 76 9, 206 10, 256 15 C 269 17, 272 30, 271 58 C 270 86, 267 101, 252 104 C 202 109, 134 108, 92 107 C 76 116, 62 123, 52 126 C 57 118, 60 111, 61 106 C 36 105, 16 102, 11 88 C 7 68, 8 34, 12 22 C 14 16, 17 14, 22 14 Z"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>

      <div className="relative px-3.5 py-2.5">
        <div className="flex items-center gap-2">
          <span className="text-[22px] font-bold leading-none tracking-[-0.01em] text-[var(--text)]">
            My stack
          </span>
          {/* Hand-drawn curved arrow pointing toward the tower */}
          <svg
            aria-hidden="true"
            viewBox="0 0 46 20"
            width="38"
            height="16"
            fill="none"
            className="mt-0.5 shrink-0 text-[var(--text)]"
          >
            <path
              d="M2 12 C 14 6, 28 7, 42 11 M 34 5 C 38 8, 41 10, 43 11 C 39 13, 36 15, 33 17"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
        <p className="m-0 mt-1 text-[14.5px] leading-[1.35] text-[var(--text-secondary)]">
          The tools I reach for daily, grouped by where they do the most work.
        </p>
      </div>
    </div>
  );
}

export function SkillsGrid() {
  const { theme } = useTheme();
  const isLight = theme === 'light';

  return (
    <div className="relative w-full">
      {/* Mobile / tablet hand-drawn note above the stack */}
      <div className="mx-auto mb-6 max-w-[1200px] px-5 md:px-8 lg:hidden">
        <HandDrawnNote />
      </div>

      {/* Desktop left-edge peeking portrait + hand-drawn speech bubble */}
      <div className="pointer-events-none hidden lg:block lg:absolute lg:left-0 lg:top-1/2 lg:z-10 lg:w-[clamp(250px,23vw,340px)] lg:-translate-y-1/2">
        <div className="mb-2 ml-[34%] w-[260px] -rotate-[1.5deg]">
          <HandDrawnNote />
        </div>
        <div className="relative aspect-[690/820] w-full">
          <Image
            src="/images/stack-peeking.png"
            alt="Illustration of Vyacheslav peeking from the left edge and pointing at his tech stack"
            fill
            sizes="(max-width: 1280px) 260px, 340px"
            className={`object-contain object-left select-none ${
              isLight ? 'opacity-95' : 'invert opacity-90'
            }`}
          />
        </div>
      </div>

      {/* Right: 5U isometric server rack with category labels on blades and hover-revealed skills */}
      <div className="mx-auto w-full max-w-[1200px] px-5 md:px-8 lg:pl-[clamp(240px,22vw,320px)]">
        <IsometricRack
          label="Languages, agents, IDEs, and tools I work with in tandem"
          units={RACK_UNITS}
          isLight={isLight}
        />
      </div>
    </div>
  );
}
