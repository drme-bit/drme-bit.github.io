import { createProject } from './helpers';

export default createProject({
  id: 'kodzuke',
  title: 'KodZuke — Anime Streaming Platform',
  url: 'https://kodzuke-frontend0-sigma.vercel.app/',
  repo: '',
  desc: 'A cinema-grade anime streaming and discovery platform backed by a GraphQL gateway and a Rust backend — featuring a 3,100+ title archive, studio dub & subtitle switching, character timestamps, and personal watchlists.',
  fullDesc:
    'KodZuke is an anime streaming, catalog, and tracking platform designed around a distraction-free dark cinema aesthetic. Instead of bloated portals, it brings curated editorial shelves, a 3,100+ title archive with instant faceted filtering, and an episode player view into one cohesive web app.\n\n'
    + 'On the backend, the platform originally started as a Java (Spring Boot) service before being migrated to Rust behind a unified GraphQL gateway. Moving off the JVM dramatically cut idle memory consumption and monthly cloud hosting costs while delivering noticeably faster query execution under concurrent catalog and episode lookups.\n\n'
    + 'Core product surfaces include:\n'
    + '• Curated Browse (/browse) — multi-frame channel spotlight, horizontal discovery shelves, and one-click watchlist saving\n'
    + '• Faceted Archive (/catalog) — 3,100+ titles filterable by format, status, season, year, studio, and genre with adjustable grid density and inline trailer previews\n'
    + '• Episode Watch View (/watch) — studio dub & subtitle selector, searchable episode rail, 1–10 episode ratings, "Who\'s in frame" character appearances, and OP/ED credits',
  tech: [
    'Rust',
    'GraphQL',
    'TypeScript',
    'React',
    'Next.js',
    'PostgreSQL',
    'Redis',
    'Docker',
  ],
  status: 'ACTIVE',
  logo: null,
  image: '/media/projects/kodzuke/images/kodzuke_browse.webp',
  images: [
    '/media/projects/kodzuke/images/kodzuke_browse.webp',
    '/media/projects/kodzuke/images/kodzuke_catalog.webp',
    '/media/projects/kodzuke/images/kodzuke_watch.webp',
  ],
  video: null,
  stages: [
    {
      title: 'Initial Java (Spring Boot) Prototype',
      duration: 'Phase 1',
      desc: 'Built the first backend iteration in Java with Spring Boot to validate the domain model — titles, episodes, studios, characters, watchlists, and ratings. While Spring Boot accelerated early scaffolding, the JVM memory baseline made always-on hosting disproportionately expensive.',
    },
    {
      title: 'Rust Backend & GraphQL Gateway Migration',
      duration: 'Phase 2',
      desc: 'Rewrote the backend in Rust with async tokio workers and exposed a typed GraphQL gateway. Idle RAM dropped from hundreds of megabytes on the JVM to a few dozen megabytes, cutting cloud resource costs and tightening tail latency on complex catalog queries.',
    },
    {
      title: 'Cinema Frontend & Faceted Catalog',
      duration: 'Phase 3',
      desc: 'Designed and shipped the monochrome dark-cinema frontend on Vercel: curated spotlight carousels, a 3,127-title faceted archive with three grid density modes and trailer drawers, and global keyboard-first search.',
    },
    {
      title: 'Watch Experience, Character Tracking & Ratings',
      duration: 'Phase 4',
      desc: 'Added multi-studio dub/subtitle switching, searchable episode lists, 1–10 episode ratings, personal watchlists, and "Who\'s in frame" character cards tied to individual episodes.',
    },
  ],
  features: [
    '3,100+ anime archive with instant multi-facet filtering & 3 density modes',
    'Unified GraphQL gateway backed by an async Rust service',
    'Curated discovery shelves with multi-frame spotlight previews',
    'Inline trailer preview drawer & metadata inspector in catalog',
    'Studio dub & subtitle switching with searchable episode lists',
    '"Who\'s in frame" episode character cards and OP/ED theme credits',
    '1–10 episode ratings, view counters, and personal watchlists',
    'Global command search ("/" shortcut) across titles, studios, and tags',
  ],
  architecture:
    'Frontend built with Next.js, React, and TypeScript deployed on Vercel, communicating through a typed GraphQL gateway with a Rust backend (migrated from an initial Spring Boot service). PostgreSQL stores normalized anime metadata, episode relations, character appearances, and user watchlists, while Redis caches hot discovery shelves and faceted catalog counts.',
  challenges:
    'The biggest engineering pivot was migrating off the initial Java / Spring Boot backend. Spring Boot made early CRUD and auth quick to assemble, but JVM heap + metaspace overhead pushed hosting tiers up before real traffic even arrived. Rewriting the service in Rust meant steeper development ergonomics — strict lifetimes across async GraphQL resolvers, explicit error handling, and slower compile cycles — in exchange for tiny memory usage, near-instant cold starts, and markedly faster execution.',
  plans:
    'Expand HLS adaptive streaming ingestion across remaining catalog entries, add synchronized watch-party rooms over WebSockets, and introduce personalized collaborative-filtering recommendations based on episode ratings.',
});
