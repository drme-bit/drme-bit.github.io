---
title: Building My Portfolio
date: 2026-07-16
category: Dev
featured: false
cover: /images/blog/building-my-portfolio.webp
tags: [React, Next.js, SCSS, Firebase]
excerpt: Decided to build a portfolio site from scratch instead of using templates. Here's what went into it.
summary: A short note on why I chose to build this site myself, what tech stack I picked, and what I learned along the way.
---

## Why from scratch

Templates are fast, but they all look the same. I wanted something that actually feels like mine — the IDE aesthetic, the 3D background, the scroll interactions. It took longer, but the result is something I can stand behind.

> **Goal:** The goal was not to build the most impressive portfolio — it was to build one that actually represents how I think about code.

## Stack choices

- **React 19 + Next.js** — App Router with Server Components
- **SCSS Modules + Tailwind** — Full control over design tokens and layout
- **Firebase** — Authentication + Firestore for reviews
- **Three.js + three-globe** — Interactive 3D graphics
- **Lenis** — Smooth scrolling
- **Vercel** — Deployment, analytics, edge functions

## Design tokens first

Started without a design system and paid for it later. Spent hours fixing spacing inconsistencies that a proper token setup would have prevented from day one. Lesson learned: design tokens first, components second.

> **Key takeaway:** Define your CSS custom properties before writing a single component. Colors, spacing, typography, border-radius — all of it goes into `:root` before anything else. You will thank yourself later.

## What I'd do differently

If I started over, I would set up the design system and component library first, before writing any page-specific code. I would also start with TypeScript from day one instead of retrofitting it later. The migration was not painful, but it was unnecessary.
