'use client';

import { useId, useState, type ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';

export interface RackSkillMark {
  label: string;
  icon: ReactNode;
}

export interface RackUnit {
  title: string;
  tag?: string;
  ledColor?: string;
  marks: RackSkillMark[];
}

export interface IsometricRackProps {
  /** Five rack units, ordered bottom (01) to top (05). */
  units: RackUnit[];
  /** Light vs dark surface tuning for the isometric ceramic/anodized surfaces. */
  isLight?: boolean;
  /** Accessible label for the rack + tensor region. */
  label?: string;
}

/* ---------------------------------------------------------------------------------------------- */
/* 30° isometric projection helpers (zero SVG blur filters for 60fps on macOS)                     */
/* ---------------------------------------------------------------------------------------------- */

const COS30 = 0.8660254;
const SIN30 = 0.5;
const RACK_OX = 185;
const RACK_OY = 384;

const isoAt = (
  x: number,
  y: number,
  z: number,
  ox = RACK_OX,
  oy = RACK_OY,
): [number, number] => [ox + (x - y) * COS30, oy + (x + y) * SIN30 - z];

const poly = (pts: [number, number][]) =>
  pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');

function boxFaces(
  x0: number,
  x1: number,
  y0: number,
  y1: number,
  z0: number,
  z1: number,
  ox = RACK_OX,
  oy = RACK_OY,
) {
  const top = poly([
    isoAt(x0, y0, z1, ox, oy),
    isoAt(x1, y0, z1, ox, oy),
    isoAt(x1, y1, z1, ox, oy),
    isoAt(x0, y1, z1, ox, oy),
  ]);
  const frontLeft = poly([
    isoAt(x0, y1, z1, ox, oy),
    isoAt(x1, y1, z1, ox, oy),
    isoAt(x1, y1, z0, ox, oy),
    isoAt(x0, y1, z0, ox, oy),
  ]);
  const frontRight = poly([
    isoAt(x1, y0, z1, ox, oy),
    isoAt(x1, y1, z1, ox, oy),
    isoAt(x1, y1, z0, ox, oy),
    isoAt(x1, y0, z0, ox, oy),
  ]);
  return { top, frontLeft, frontRight };
}

// Rack geometry constants
const UNIT_COUNT = 5;
const CAB_HALF = 104;
const BLADE_HALF = 93;
const BLADE_H = 38;
const SLOT_PITCH = 55;
const PULL_DIST = 40;
const PULL_DX = -PULL_DIST * COS30;
const PULL_DY = PULL_DIST * SIN30;

// Tensor stack geometry (3 stacked isometric 3×3 tensor layers on the right side)
const TENSOR_OX = 640;
const TENSOR_OY = 368;
const TENSOR_LAYERS = [
  { id: 'T0', z: 24, label: 'T₀ · BASE' },
  { id: 'T1', z: 126, label: 'T₁ · CORE' },
  { id: 'T2', z: 228, label: 'T₂ · SHIP' },
];
const CELL_SIZE = 28;
const CELL_GAP = 5;
const CELL_DEPTH = 9;

// Deterministic active-cell patterns (indices 0..8 in a 3×3 matrix) per blade 0..4
const TENSOR_PATTERNS: number[][][] = [
  // 01 Infra & Data: heavy bottom layer
  [[0, 1, 2, 4, 6, 8], [4], [4]],
  // 02 Systems & Logic: bottom + middle compute
  [[1, 3, 4, 5], [0, 2, 4, 6, 8], [4]],
  // 03 UI & Graphics (Core): full middle + diagonal resonance
  [[4, 7], [0, 1, 2, 3, 4, 5, 6, 7, 8], [1, 4, 7]],
  // 04 AI Tandem: middle + upper attention pattern
  [[4], [1, 3, 4, 5, 7], [0, 2, 4, 6, 8]],
  // 05 IDEs & Ship: upper output layer
  [[4], [2, 4, 6], [0, 1, 2, 3, 4, 5, 7, 8]],
];

// Which tensor layer (0..2) each blade's beam primarily feeds into
const BLADE_TO_TENSOR = [0, 0, 1, 2, 2];

export function IsometricRack({
  units,
  isLight = true,
  label = 'Interactive server rack connected by animated beams to multi-layer tensors',
}: IsometricRackProps) {
  const uid = useId().replace(/[^\w-]/g, '');
  const [hovered, setHovered] = useState<number | null>(null);
  const [pinned, setPinned] = useState<number | null>(null);
  const reducedMotion = useReducedMotion();

  const activeIndex = hovered ?? pinned;
  const activeUnit = activeIndex !== null ? units[activeIndex] : null;
  const activeColor = activeUnit?.ledColor ?? (isLight ? '#17191d' : '#f0eeeb');

  const palette = isLight
    ? {
        cabinetTop: '#f5f5f3',
        cabinetLeft: '#e5e4e0',
        cabinetRight: '#d6d4ce',
        cabinetStroke: 'rgba(20, 22, 26, 0.16)',
        bayVoid: '#c9c7c0',
        bladeTop: '#ffffff',
        bladeTopActive: '#ffffff',
        bladeLeft: '#ecebe7',
        bladeLeftActive: '#f4f3f0',
        bladeRight: '#dfddd7',
        bladeRightActive: '#eae8e2',
        bladeStroke: 'rgba(20, 22, 26, 0.22)',
        bladeStrokeActive: 'rgba(20, 22, 26, 0.56)',
        vent: 'rgba(20, 22, 26, 0.26)',
        label: 'rgba(20, 22, 26, 0.62)',
        labelActive: '#14161a',
        handle: 'rgba(20, 22, 26, 0.4)',
        shadowOuter: 'rgba(20, 22, 26, 0.055)',
        shadowInner: 'rgba(20, 22, 26, 0.09)',
        rail: 'rgba(20, 22, 26, 0.14)',
        beamTrack: 'rgba(20, 22, 26, 0.13)',
        cellTop: '#ffffff',
        cellLeft: '#ecebe7',
        cellRight: '#dfddd7',
        cellStroke: 'rgba(20, 22, 26, 0.18)',
      }
    : {
        cabinetTop: '#1d2026',
        cabinetLeft: '#14171c',
        cabinetRight: '#101216',
        cabinetStroke: 'rgba(255, 255, 255, 0.12)',
        bayVoid: '#090a0d',
        bladeTop: '#242830',
        bladeTopActive: '#2e333e',
        bladeLeft: '#1a1e24',
        bladeLeftActive: '#232832',
        bladeRight: '#15181f',
        bladeRightActive: '#1e232c',
        bladeStroke: 'rgba(255, 255, 255, 0.15)',
        bladeStrokeActive: 'rgba(255, 255, 255, 0.45)',
        vent: 'rgba(255, 255, 255, 0.22)',
        label: 'rgba(240, 238, 235, 0.62)',
        labelActive: '#ffffff',
        handle: 'rgba(255, 255, 255, 0.4)',
        shadowOuter: 'rgba(0, 0, 0, 0.28)',
        shadowInner: 'rgba(0, 0, 0, 0.44)',
        rail: 'rgba(255, 255, 255, 0.14)',
        beamTrack: 'rgba(255, 255, 255, 0.11)',
        cellTop: '#252932',
        cellLeft: '#1b1f26',
        cellRight: '#15181e',
        cellStroke: 'rgba(255, 255, 255, 0.14)',
      };

  const totalZ = UNIT_COUNT * SLOT_PITCH + 24;
  const plinth = boxFaces(-CAB_HALF, CAB_HALF, -CAB_HALF, CAB_HALF, -14, 0);
  const topCap = boxFaces(-CAB_HALF, CAB_HALF, -CAB_HALF, CAB_HALF, totalZ, totalZ + 14);

  const backLeftWall = poly([
    isoAt(-CAB_HALF, -CAB_HALF, 0),
    isoAt(CAB_HALF, -CAB_HALF, 0),
    isoAt(CAB_HALF, -CAB_HALF, totalZ),
    isoAt(-CAB_HALF, -CAB_HALF, totalZ),
  ]);
  const backRightWall = poly([
    isoAt(-CAB_HALF, -CAB_HALF, 0),
    isoAt(-CAB_HALF, CAB_HALF, 0),
    isoAt(-CAB_HALF, CAB_HALF, totalZ),
    isoAt(-CAB_HALF, -CAB_HALF, totalZ),
  ]);

  const togglePin = (index: number) => setPinned((prev) => (prev === index ? null : index));

  // Entry port coordinates on the left corner and exit ports on the right corner of each tensor layer
  const tensorPorts = TENSOR_LAYERS.map((layer) =>
    isoAt(-62, 16, layer.z + CELL_DEPTH * 0.5, TENSOR_OX, TENSOR_OY),
  );
  const tensorExitPorts = TENSOR_LAYERS.map((layer) =>
    isoAt(62, -16, layer.z + CELL_DEPTH * 0.5, TENSOR_OX, TENSOR_OY),
  );
  const activeTensorIdx = activeIndex !== null ? (BLADE_TO_TENSOR[activeIndex] ?? 1) : null;

  return (
    <div
      role="region"
      aria-label={label}
      className="isolate grid w-full grid-cols-1 items-center gap-6 md:grid-cols-[minmax(0,1fr)_215px] lg:grid-cols-[minmax(0,1fr)_245px] lg:gap-4"
      onMouseLeave={() => setHovered(null)}
    >
      {/* Unified isometric stage: 5U Server Rack → 5 Animated Beams → 3 Stacked 3×3 Tensor Layers */}
      <div className="relative mx-auto w-full max-w-[740px] select-none">
        <svg
          viewBox="-18 -54 786 584"
          className="block h-auto w-full"
          role="img"
          aria-label="5-unit isometric server rack feeding animated beams into 3 stacked 3x3 tensor layers"
        >
          <defs>
            {units.map((unit, i) => {
              const c = unit.ledColor ?? '#34d399';
              return (
                <linearGradient key={i} id={`${uid}-beam-${i}`} x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor={c} stopOpacity="0" />
                  <stop offset="35%" stopColor={c} stopOpacity="0.85" />
                  <stop offset="75%" stopColor={c} stopOpacity="1" />
                  <stop offset="100%" stopColor={c} stopOpacity="0" />
                </linearGradient>
              );
            })}
          </defs>

          {/* Floor contact shadow under 5U Rack */}
          <polygon
            points={poly([
              isoAt(-CAB_HALF - 16, -CAB_HALF - 16, -22),
              isoAt(CAB_HALF + 16, -CAB_HALF - 16, -22),
              isoAt(CAB_HALF + 16, CAB_HALF + 24, -22),
              isoAt(-CAB_HALF - 16, CAB_HALF + 24, -22),
            ])}
            fill={palette.shadowOuter}
          />
          <polygon
            points={poly([
              isoAt(-CAB_HALF - 4, -CAB_HALF - 4, -18),
              isoAt(CAB_HALF + 4, -CAB_HALF - 4, -18),
              isoAt(CAB_HALF + 4, CAB_HALF + 10, -18),
              isoAt(-CAB_HALF - 4, CAB_HALF + 10, -18),
            ])}
            fill={palette.shadowInner}
          />

          {/* Base plinth & interior walls of Rack */}
          <polygon points={plinth.top} fill={palette.cabinetTop} stroke={palette.cabinetStroke} strokeWidth="1" />
          <polygon points={plinth.frontLeft} fill={palette.cabinetLeft} stroke={palette.cabinetStroke} strokeWidth="1" />
          <polygon points={plinth.frontRight} fill={palette.cabinetRight} stroke={palette.cabinetStroke} strokeWidth="1" />
          <polygon points={backLeftWall} fill={palette.bayVoid} stroke={palette.cabinetStroke} strokeWidth="1" />
          <polygon points={backRightWall} fill={palette.cabinetLeft} stroke={palette.cabinetStroke} strokeWidth="1" />

          {/* 5 Animated Beams fanning from each blade's right port into the 3 Tensor Layers */}
          {units.map((unit, i) => {
            const zMid = 10 + i * SLOT_PITCH + BLADE_H * 0.5;
            const [px, py] = isoAt(CAB_HALF, 0, zMid);
            const sx = px + 8;
            const sy = py;
            const targetTensor = BLADE_TO_TENSOR[i] ?? 1;
            const [tx, ty] = tensorPorts[targetTensor];
            const c1x = sx + 96;
            const c2x = tx - 96;
            const d = `M ${sx.toFixed(1)} ${sy.toFixed(1)} C ${c1x.toFixed(1)} ${sy.toFixed(1)}, ${c2x.toFixed(1)} ${ty.toFixed(1)}, ${(tx - 6).toFixed(1)} ${ty.toFixed(1)}`;
            const isActive = activeIndex === i;
            const dimmed = activeIndex !== null && !isActive;
            const color = unit.ledColor ?? '#34d399';

            return (
              <g key={`beam-${unit.title}`}>
                <path
                  d={d}
                  fill="none"
                  stroke={isActive ? color : palette.beamTrack}
                  strokeWidth={isActive ? 1.8 : 1.15}
                  opacity={dimmed ? 0.3 : isActive ? 0.55 : 1}
                />

                {!reducedMotion && (
                  <motion.path
                    d={d}
                    fill="none"
                    stroke={`url(#${uid}-beam-${i})`}
                    strokeWidth={isActive ? 2.6 : 1.8}
                    strokeLinecap="round"
                    strokeDasharray="46 270"
                    initial={{ strokeDashoffset: 316 }}
                    animate={{ strokeDashoffset: 0 }}
                    transition={{
                      duration: isActive ? 1.25 : 3.2,
                      delay: isActive ? 0 : i * 0.55,
                      repeat: Infinity,
                      ease: 'linear',
                    }}
                    style={{ opacity: dimmed ? 0.14 : isActive ? 1 : 0.65 }}
                  />
                )}

                <circle cx={sx} cy={sy} r={isActive ? 3.5 : 2.2} fill={isActive ? color : palette.rail} />
              </g>
            );
          })}

          {/* 5 Sliding Blade Units (bottom 0 → top 4) */}
          {units.map((unit, i) => {
            const z0 = 10 + i * SLOT_PITCH;
            const z1 = z0 + BLADE_H;
            const isActive = activeIndex === i;
            const faces = boxFaces(-BLADE_HALF, BLADE_HALF, -BLADE_HALF, BLADE_HALF, z0, z1);

            const topInset = poly([
              isoAt(-BLADE_HALF + 13, -BLADE_HALF + 13, z1),
              isoAt(BLADE_HALF - 13, -BLADE_HALF + 13, z1),
              isoAt(BLADE_HALF - 13, BLADE_HALF - 13, z1),
              isoAt(-BLADE_HALF + 13, BLADE_HALF - 13, z1),
            ]);

            const [ledX, ledY] = isoAt(-BLADE_HALF + 16, BLADE_HALF, z0 + BLADE_H * 0.52);
            const [h1x, h1y] = isoAt(BLADE_HALF - 36, BLADE_HALF, z0 + BLADE_H * 0.52);
            const [h2x, h2y] = isoAt(BLADE_HALF - 14, BLADE_HALF, z0 + BLADE_H * 0.52);
            const [titleX, titleY] = isoAt(BLADE_HALF, 0, z0 + BLADE_H * 0.52);
            const ledColor = unit.ledColor ?? (isLight ? '#17191d' : '#f0eeeb');

            return (
              <motion.g
                key={unit.title}
                role="button"
                tabIndex={0}
                aria-label={`${unit.title} — ${unit.marks.map((m) => m.label).join(', ')}`}
                aria-pressed={pinned === i}
                onMouseEnter={() => setHovered(i)}
                onFocus={() => setHovered(i)}
                onBlur={() => setHovered(null)}
                onClick={() => togglePin(i)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    togglePin(i);
                  }
                }}
                initial={false}
                animate={{
                  x: isActive ? PULL_DX : 0,
                  y: isActive ? PULL_DY : 0,
                }}
                transition={
                  reducedMotion
                    ? { duration: 0.05 }
                    : { type: 'spring', stiffness: 260, damping: 26, mass: 0.9 }
                }
                className="cursor-pointer outline-none"
              >
                <polygon
                  points={faces.top}
                  fill={isActive ? palette.bladeTopActive : palette.bladeTop}
                  stroke={isActive ? palette.bladeStrokeActive : palette.bladeStroke}
                  strokeWidth={isActive ? '1.35' : '1'}
                />
                <polygon
                  points={topInset}
                  fill="none"
                  stroke={palette.rail}
                  strokeWidth="0.9"
                  opacity={isActive ? 0.9 : 0.4}
                />
                <polygon
                  points={faces.frontLeft}
                  fill={isActive ? palette.bladeLeftActive : palette.bladeLeft}
                  stroke={isActive ? palette.bladeStrokeActive : palette.bladeStroke}
                  strokeWidth={isActive ? '1.35' : '1'}
                />

                {[0, 1, 2, 3].map((slot) => {
                  const sx = -8 + slot * 13;
                  const [vx1, vy1] = isoAt(sx, BLADE_HALF, z0 + 10);
                  const [vx2, vy2] = isoAt(sx, BLADE_HALF, z1 - 10);
                  return (
                    <line
                      key={slot}
                      x1={vx1}
                      y1={vy1}
                      x2={vx2}
                      y2={vy2}
                      stroke={palette.vent}
                      strokeWidth="1.35"
                      strokeLinecap="round"
                    />
                  );
                })}

                <circle cx={ledX} cy={ledY} r={isActive ? 3.3 : 2.2} fill={isActive ? ledColor : palette.vent} />
                {isActive && <circle cx={ledX} cy={ledY} r={6.8} fill={ledColor} opacity="0.22" />}

                <line
                  x1={h1x}
                  y1={h1y}
                  x2={h2x}
                  y2={h2y}
                  stroke={palette.handle}
                  strokeWidth="2.3"
                  strokeLinecap="round"
                />

                <polygon
                  points={faces.frontRight}
                  fill={isActive ? palette.bladeRightActive : palette.bladeRight}
                  stroke={isActive ? palette.bladeStrokeActive : palette.bladeStroke}
                  strokeWidth={isActive ? '1.35' : '1'}
                />
                <text
                  x={titleX}
                  y={titleY}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize="10.8"
                  fontFamily="var(--font-mono), monospace"
                  fontWeight={isActive ? 600 : 500}
                  letterSpacing="0.06em"
                  fill={isActive ? palette.labelActive : palette.label}
                  transform="skewY(-30)"
                  style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
                >
                  {unit.title.toUpperCase()}
                </text>
              </motion.g>
            );
          })}

          {/* Open-rack vertical pillars & top cap */}
          {[
            [CAB_HALF, -CAB_HALF],
            [-CAB_HALF, CAB_HALF],
          ].map(([px, py], idx) => {
            const [x1, y1] = isoAt(px, py, 0);
            const [x2, y2] = isoAt(px, py, totalZ);
            return <line key={idx} x1={x1} y1={y1} x2={x2} y2={y2} stroke={palette.cabinetStroke} strokeWidth="1.5" />;
          })}

          <polygon points={topCap.top} fill={palette.cabinetTop} stroke={palette.cabinetStroke} strokeWidth="1" />
          <polygon points={topCap.frontLeft} fill={palette.cabinetLeft} stroke={palette.cabinetStroke} strokeWidth="1" />
          <polygon points={topCap.frontRight} fill={palette.cabinetRight} stroke={palette.cabinetStroke} strokeWidth="1" />

          {[-38, -22, -6, 10, 26].map((offset) => {
            const [lx1, ly1] = isoAt(offset, -48, totalZ + 14);
            const [lx2, ly2] = isoAt(offset, 48, totalZ + 14);
            return (
              <line
                key={offset}
                x1={lx1}
                y1={ly1}
                x2={lx2}
                y2={ly2}
                stroke={palette.rail}
                strokeWidth="1.2"
                strokeLinecap="round"
              />
            );
          })}

          {/* RIGHT: 3 Stacked Isometric 3×3 AI Tensor Layers */}
          <g>
            {/* Floor shadow under tensor stack */}
            <polygon
              points={poly([
                isoAt(-64, -64, -18, TENSOR_OX, TENSOR_OY),
                isoAt(64, -64, -18, TENSOR_OX, TENSOR_OY),
                isoAt(64, 64, -18, TENSOR_OX, TENSOR_OY),
                isoAt(-64, 64, -18, TENSOR_OX, TENSOR_OY),
              ])}
              fill={palette.shadowOuter}
            />

            {/* Vertical dashed tensor axis rails connecting the 3 layers */}
            {[
              [-48, -48],
              [48, -48],
              [-48, 48],
              [48, 48],
            ].map(([ax, ay], idx) => {
              const [x1, y1] = isoAt(ax, ay, TENSOR_LAYERS[0].z, TENSOR_OX, TENSOR_OY);
              const [x2, y2] = isoAt(ax, ay, TENSOR_LAYERS[2].z + CELL_DEPTH, TENSOR_OX, TENSOR_OY);
              return (
                <line
                  key={idx}
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={palette.rail}
                  strokeWidth="1"
                  strokeDasharray="3 4"
                />
              );
            })}

            {/* Render each 3×3 Tensor Layer bottom → top */}
            {TENSOR_LAYERS.map((layer, layerIdx) => {
              const activePattern =
                activeIndex !== null
                  ? TENSOR_PATTERNS[activeIndex]?.[layerIdx] ?? []
                  : layerIdx === 1
                    ? [4]
                    : [];
              const isPrimaryLayer =
                activeIndex !== null && BLADE_TO_TENSOR[activeIndex] === layerIdx;
              const [portX, portY] = tensorPorts[layerIdx];

              // Build the 9 cells of the 3×3 matrix in painter's order (row 0..2, col 0..2)
              const startOffset = -((3 * CELL_SIZE + 2 * CELL_GAP) / 2);

              return (
                <motion.g
                  key={layer.id}
                  initial={false}
                  animate={{ y: isPrimaryLayer ? -6 : 0 }}
                  transition={
                    reducedMotion
                      ? { duration: 0.05 }
                      : { type: 'spring', stiffness: 260, damping: 24 }
                  }
                >
                  {/* Entry port dot where the beams land */}
                  <circle
                    cx={portX - 6}
                    cy={portY}
                    r={isPrimaryLayer ? 3.5 : 2.2}
                    fill={isPrimaryLayer ? activeColor : palette.rail}
                  />

                  {/* Subtle bounding tray under the 3×3 tensor slice */}
                  <polygon
                    points={poly([
                      isoAt(-58, -58, layer.z - 2, TENSOR_OX, TENSOR_OY),
                      isoAt(58, -58, layer.z - 2, TENSOR_OX, TENSOR_OY),
                      isoAt(58, 58, layer.z - 2, TENSOR_OX, TENSOR_OY),
                      isoAt(-58, 58, layer.z - 2, TENSOR_OX, TENSOR_OY),
                    ])}
                    fill={palette.cabinetTop}
                    fillOpacity="0.45"
                    stroke={isPrimaryLayer ? activeColor : palette.rail}
                    strokeWidth={isPrimaryLayer ? '1.2' : '0.9'}
                  />

                  {/* 3×3 individual tensor cells */}
                  {[0, 1, 2].map((row) =>
                    [0, 1, 2].map((col) => {
                      const cellIdx = row * 3 + col;
                      const isLit = activePattern.includes(cellIdx);
                      const x0 = startOffset + col * (CELL_SIZE + CELL_GAP);
                      const y0 = startOffset + row * (CELL_SIZE + CELL_GAP);
                      const lift = isLit && activeIndex !== null ? 5 : 0;
                      const cell = boxFaces(
                        x0,
                        x0 + CELL_SIZE,
                        y0,
                        y0 + CELL_SIZE,
                        layer.z + lift,
                        layer.z + CELL_DEPTH + lift,
                        TENSOR_OX,
                        TENSOR_OY,
                      );

                      return (
                        <g key={cellIdx}>
                          <polygon
                            points={cell.top}
                            fill={isLit ? activeColor : palette.cellTop}
                            fillOpacity={isLit ? (activeIndex !== null ? 0.85 : 0.45) : 1}
                            stroke={isLit ? activeColor : palette.cellStroke}
                            strokeWidth={isLit ? '1.1' : '0.85'}
                          />
                          <polygon
                            points={cell.frontLeft}
                            fill={isLit ? activeColor : palette.cellLeft}
                            fillOpacity={isLit ? 0.52 : 1}
                            stroke={isLit ? activeColor : palette.cellStroke}
                            strokeWidth="0.85"
                          />
                          <polygon
                            points={cell.frontRight}
                            fill={isLit ? activeColor : palette.cellRight}
                            fillOpacity={isLit ? 0.38 : 1}
                            stroke={isLit ? activeColor : palette.cellStroke}
                            strokeWidth="0.85"
                          />
                        </g>
                      );
                    }),
                  )}

                  {/* Output terminal dot on right edge of tensor layer */}
                  {(() => {
                    const [ex, ey] = tensorExitPorts[layerIdx];
                    return (
                      <circle
                        cx={ex + 4}
                        cy={ey}
                        r={isPrimaryLayer ? 3.2 : 1.8}
                        fill={isPrimaryLayer ? activeColor : palette.rail}
                      />
                    );
                  })()}
                </motion.g>
              );
            })}

            {/* Output beams from all 3 AI Tensor layers converging into the right-hand Skills output */}
            {TENSOR_LAYERS.map((layer, layerIdx) => {
              const [ex, ey] = tensorExitPorts[layerIdx];
              const isPrimaryOut = activeTensorIdx === layerIdx;
              const dimmedOut = activeTensorIdx !== null && !isPrimaryOut;
              const ox = ex + 4;
              const oy = ey - (isPrimaryOut ? 6 : 0);
              const d = `M ${ox.toFixed(1)} ${oy.toFixed(1)} C ${(ox + 34).toFixed(1)} ${oy.toFixed(1)}, 726 242, 754 242`;

              return (
                <g key={`out-beam-${layer.id}`}>
                  <path
                    d={d}
                    fill="none"
                    stroke={isPrimaryOut ? activeColor : palette.beamTrack}
                    strokeWidth={isPrimaryOut ? 1.8 : 1.1}
                    opacity={dimmedOut ? 0.28 : isPrimaryOut ? 0.6 : 0.9}
                  />
                  {!reducedMotion && (
                    <motion.path
                      d={d}
                      fill="none"
                      stroke={isPrimaryOut ? activeColor : palette.label}
                      strokeWidth={isPrimaryOut ? 2.4 : 1.5}
                      strokeLinecap="round"
                      strokeDasharray="24 120"
                      initial={{ strokeDashoffset: 144 }}
                      animate={{ strokeDashoffset: 0 }}
                      transition={{
                        duration: isPrimaryOut ? 1.05 : 2.8,
                        delay: isPrimaryOut ? 0 : layerIdx * 0.45,
                        repeat: Infinity,
                        ease: 'linear',
                      }}
                      style={{ opacity: dimmedOut ? 0.12 : isPrimaryOut ? 0.95 : 0.45 }}
                    />
                  )}
                </g>
              );
            })}

            {/* Right output convergence terminal feeding into the Skills panel */}
            <circle cx={754} cy={242} r={activeIndex !== null ? 7 : 5} fill={activeColor} opacity="0.18" />
            <circle cx={754} cy={242} r="3.2" fill={activeIndex !== null ? activeColor : palette.rail} />
          </g>
        </svg>
      </div>

      {/* Mobile quick-select pills so touch users don't have to target overlapping isometric polygons */}
      <div
        role="tablist"
        aria-label="Select stack module"
        className="flex flex-wrap gap-1.5 md:hidden"
      >
        {units.map((unit, idx) => {
          const selected = activeIndex === idx;
          const dotColor = unit.ledColor ?? (isLight ? '#17191d' : '#f0eeeb');
          return (
            <button
              key={unit.title}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => togglePin(idx)}
              className={`inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11.5px] font-medium transition-colors ${
                selected
                  ? 'border-[var(--text)] bg-[var(--bg-elevated)] text-[var(--text)]'
                  : 'border-[var(--border)] bg-transparent text-[var(--text-secondary)] hover:border-[var(--border-hover)] hover:text-[var(--text)]'
              }`}
            >
              <span
                aria-hidden="true"
                className="size-1.5 shrink-0 rounded-full"
                style={{ backgroundColor: dotColor }}
              />
              <span>{unit.title}</span>
            </button>
          );
        })}
      </div>

      {/* Right-hand output stage: skills flow naturally out of the active tensor layer */}
      <div className="flex min-h-[72px] flex-col justify-center md:min-h-[240px]">
        <AnimatePresence mode="wait">
          {activeUnit && activeIndex !== null ? (
            <motion.div
              key={activeUnit.title}
              initial={{ opacity: 0, x: reducedMotion ? 0 : -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: reducedMotion ? 0 : 8 }}
              transition={{ duration: reducedMotion ? 0.08 : 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col gap-4"
            >
              <div className="flex items-center gap-2.5">
                <span
                  className="size-2 shrink-0 rounded-full"
                  style={{ backgroundColor: activeColor }}
                />
                <h4 className="m-0 font-display text-[1.25rem] font-semibold tracking-[-0.025em] text-[var(--text)]">
                  {activeUnit.title}
                </h4>
              </div>

              <div className="grid grid-cols-3 gap-x-4 gap-y-4 pt-1">
                {activeUnit.marks.map((mark, idx) => (
                  <motion.div
                    key={mark.label}
                    initial={{ opacity: 0, y: reducedMotion ? 0 : 8, scale: reducedMotion ? 1 : 0.9 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{
                      duration: reducedMotion ? 0.05 : 0.22,
                      delay: reducedMotion ? 0 : 0.04 + idx * 0.04,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className="group/skill flex flex-col items-center gap-1.5 text-[var(--text)]"
                  >
                    <span className="transition-transform duration-150 group-hover/skill:scale-110">
                      {mark.icon}
                    </span>
                    <span className="text-center font-mono text-[10px] leading-tight text-[var(--text-dim)] transition-colors group-hover/skill:text-[var(--text)]">
                      {mark.label}
                    </span>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="idle-side"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="flex flex-col gap-1 text-[var(--text-dim)]"
            >
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--text-dim)]">
                Output · Skills
              </span>
              <p
                className="m-0 hidden text-[16px] leading-snug text-[var(--text-secondary)] select-none md:block"
                style={{
                  fontFamily:
                    "'Bradley Hand', 'Segoe Print', 'Marker Felt', 'Chalkboard SE', cursive",
                }}
              >
                ← hover a blade to inspect
              </p>
              <p
                className="m-0 text-[15px] leading-snug text-[var(--text-secondary)] select-none md:hidden"
                style={{
                  fontFamily:
                    "'Bradley Hand', 'Segoe Print', 'Marker Felt', 'Chalkboard SE', cursive",
                }}
              >
                ↑ tap a category or blade to inspect
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default IsometricRack;
