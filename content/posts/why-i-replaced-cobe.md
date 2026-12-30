---
title: Why I Replaced cobe with three-globe
date: 2026-07-19
category: Frontend
featured: false
cover: /images/blog/why-i-replaced-cobe.webp
tags: [React, Three.js, three-globe, cobe, WebGL]
excerpt: cobe looked great in demos but fell apart in production. Here is what went wrong and why three-globe was the right call.
summary: A deep dive into the technical reasons behind migrating from cobe to three-globe for the interactive skill globe.
---

## The original choice

`cobe` is a beautiful library. The demo on their homepage is hypnotic — a glowing globe with smooth rotation and a minimal API. It ships as a single canvas element, takes a few config options, and just works. For a portfolio site, it seemed like the perfect choice: small bundle, zero dependencies, and it looks impressive with almost no effort. I integrated it into the Skills section and for about a week everything was fine.

## Where cobe fell apart

- **Marker Projection** — Renders to 2D canvas only, no access to 3D-to-screen projection, required reverse-engineering the rotation matrix, and broke on resize.
- **Mobile Performance** — Full pixel ratio with no DPI cap, no pause-on-idle support, and noticeable battery drain on high-DPI phones.
- **Feature Ceiling** — No arcs between markers, no polygon outlines, no per-marker sizing — a dead end for interactivity.

## Why three-globe won

`three-globe` is built on Three.js and integrates with React Three Fiber. This means a full 3D scene with proper depth, lighting, and camera controls. Marker projection becomes trivial with `Vector3.project()`.

```typescript
// Screen-space projection in three-globe
const pos = new THREE.Vector3(lat, lng, 0);
pos.project(camera);
const x = ((pos.x + 1) / 2) * window.innerWidth;
const y = ((-pos.y + 1) / 2) * window.innerHeight;
```

Key wins after switching:

- **Performance** — `frameloop="demand"` pauses when idle, lower-poly geometries on mobile, 50+ interactive markers at 60fps.
- **Features** — Arcs connecting skill groups, custom SVG polygons for borders, per-point sizing and coloring, HTML labels via `Vector3.project()`.

## The migration in practice

The migration took about two days. The hardest part was rebuilding the marker overlay system — computing screen positions from lat/lng in the R3F render loop, then positioning DOM elements over the canvas. I wrote a `GlobeManager` class that handles filter, search, select, and disabled states as pure state updates, keeping the R3F component clean.

1. **Day 1** — Rebuild marker overlay system with `Vector3.project()` and implement `GlobeManager` for state management.
2. **Day 2** — Add arcs, polygon highlights, custom marker shapes, and mobile performance tuning.

## When to still use cobe

`cobe` is not a bad library. If you need a quick, decorative globe with zero interactivity — a hero background, a loading screen, a visual accent — `cobe` is still the fastest path to a good-looking result. The API is simpler, the bundle is smaller, and you do not need to understand Three.js at all. But the moment you need custom markers, screen-space projection, mobile optimization, or any feature beyond "glowing spinning sphere," you will hit a wall.
