---
title: Integrating a Node.js Backend
date: 2026-07-20
category: Backend
featured: false
cover: /images/blog/integrating-nodejs.webp
tags: [Node.js, Next.js, Firebase, API, TypeScript]
excerpt: Moving beyond static sites — adding a Node.js API layer for authentication, rate limiting, and server-side logic.
summary: How I extended this portfolio from a pure static site to a full-stack application with a Node.js backend.
---

## Architecture overview

The request flow moves cleanly through four stages:

- **Client** — React / Next.js UI
- **API Route** — Next.js Route Handlers
- **Middleware** — Auth verification & rate limiting
- **Firestore** — Server-side writes via Admin SDK

## Why a backend at all

A portfolio site does not need a backend. But this one has features that benefit from server-side logic: the reviews system writes to Firestore, the contact form needs validation, and I wanted rate limiting to prevent abuse. Next.js App Router makes this trivial — API routes live inside the same project, deploy to the same Vercel function, and share types with the frontend.

## Next.js API Routes

Each API route is a standard Next.js Route Handler. The server has full access to environment variables, Firebase Admin, and any Node.js API — no CORS, no separate deployment, no cold starts on a different region.

```typescript
// app/api/reviews/route.ts
import { NextResponse } from 'next/server';
import { db } from '@/lib/firebase-admin';

export async function POST(req: Request) {
  const body = await req.json();

  if (!body.text || body.text.length > 500) {
    return NextResponse.json(
      { error: 'Invalid review' },
      { status: 400 },
    );
  }

  await db.collection('reviews').add({
    ...body,
    approved: false,
    createdAt: new Date(),
  });

  return NextResponse.json({ ok: true });
}
```

## Firebase Admin for server-side writes

The client-side Firebase SDK works fine for reads and auth, but server-side writes need Firebase Admin. It bypasses security rules (since the server is trusted) and gives access to admin-only operations like querying across all users or writing to protected collections.

```typescript
// lib/firebase-admin.ts
import { initializeApp, cert, getApps } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

if (!getApps().length) {
  initializeApp({
    credential: cert({
      projectId: process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
    }),
  });
}

export const db = getFirestore();
```

## Rate limiting without Redis

For a portfolio site, full Redis-backed rate limiting is overkill. Simpler approaches that work well:

- **Vercel KV (Upstash)** — Serverless Redis, 30k requests/day free tier
- **In-memory Map** — Fine for single-region, resets on cold start
- **IP or User-based** — Depending on auth state
- **Sliding window** — Smooth rate curves, no burst spikes

## Middleware for auth checks

Next.js middleware runs before the route handler. Perfect for validating Firebase tokens on protected API routes without duplicating auth logic in every handler.

```typescript
// middleware.ts
import { NextResponse } from 'next/server';
import { verifyAuthToken } from './lib/firebase-admin';

export async function middleware(req: Request) {
  const token = req.headers.get('Authorization')?.split('Bearer ')[1];

  if (!token) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const decoded = await verifyAuthToken(token);
  if (!decoded) {
    return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
  }

  const headers = new Headers(req.headers);
  headers.set('x-user-id', decoded.uid);

  return NextResponse.next({ request: { headers } });
}
```

## When server-side matters

Most portfolio features work fine as static content. But anything involving user data, write operations, or sensitive logic benefits from a server layer. The reviews system is the perfect example: client-side auth for the UI, server-side writes for data integrity, and middleware for consistent auth checks across all protected routes.
