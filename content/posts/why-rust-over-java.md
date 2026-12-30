---
title: Why I Moved My Backend from Java (Spring Boot) to Rust
date: 2026-12-30
category: Backend
featured: true
cover: /images/blog/why-rust-over-java.webp
tags: [Rust, Java, Spring Boot, Backend, GraphQL]
excerpt: The backend originally started on Java and Spring Boot — until JVM memory overhead made hosting expensive. Moving to Rust cut server footprint by an order of magnitude and sped up execution, even if writing it is noticeably harder.
summary: Why I rewrote a working Spring Boot backend in Rust — trading framework comfort and rapid annotations for a tiny memory footprint, lower cloud bills, and faster execution.
---

## It Actually Started in Java

When I started building the backend for projects like [KodZuke](https://kodzuke-frontend0-sigma.vercel.app/) — an anime streaming and 3,100+ title catalog platform backed by a GraphQL gateway — **Java with Spring Boot** was my first pick.

On paper, and during the first weeks of development, Spring Boot is hard to beat. Dependency injection, Spring Security, declarative transactions, migrations, and validation all snap together with a handful of annotations. When you are still shaping your schema — titles, episodes, studio dubs, character appearances, watchlists, and ratings — nothing gets a structured API off the ground faster.

```java
@QueryMapping
@Transactional(readOnly = true)
public CatalogSlice catalog(@Argument CatalogFilter filter, @Argument PageInput page) {
    return catalogService.searchTitles(filter, page);
}
```

If pure feature velocity on an unlimited cloud budget were the only metric, the backend would probably still be running on Spring Boot today.

## Where the Pain Started: Hosting Costs & JVM Footprint

The reality check arrived the moment I deployed the service onto real, self-funded cloud infrastructure.

Even a relatively lean Spring Boot service carries the **JVM tax** before a single user opens the catalog: heap reservation, Metaspace, thread stacks, classloader caches, and headroom for the garbage collector so it doesn't thrash under load. A service doing straightforward PostgreSQL + Redis + GraphQL work easily sat at **380–550 MB of resident memory at idle**, climbing higher during concurrent catalog filtering bursts.

On cloud platforms where pricing scales steeply by RAM tier, that baseline hurts:

- Small `256 MB` or `512 MB` container instances either hit `OOMKilled` under concurrent requests or spent CPU cycles fighting GC pressure.
- Scaling horizontally or splitting microservices multiplied that baseline memory cost across every container.
- Cold starts and redeploys took several seconds while Spring scanned the classpath and warmed up JIT paths.

When you are paying out of pocket for always-on personal products, paying extra every month just to keep an idle runtime warm stops making sense very quickly.

## Why Rust Won on Runtime & Infrastructure

Rewriting the backend in **Rust** (`tokio`, `axum`, `sqlx`, and `async-graphql`) flipped the resource profile overnight. Instead of shipping a bytecode runtime and tuning `-Xmx` flags against container limits, the deployment artifact became a single statically linked native binary inside a minimal container image.

| Metric | Java (Spring Boot 3 / JVM) | Rust (`axum` + `tokio` + `sqlx`) |
| --- | --- | --- |
| Idle resident RAM | ~420 MB | ~22 MB |
| Container image size | ~270 MB | ~19 MB |
| Cold start to first request | ~2.8 – 4.2 s | < 35 ms |
| Tail latency (`p99`) under load | Periodic GC pause spikes | Flat, predictable |

Two benefits stood out immediately in production:

1. **Dramatically cheaper hosting** — the entire Rust API and GraphQL gateway runs comfortably inside the smallest cloud instance tier with plenty of headroom left for Redis and connection pools.
2. **Faster, more predictable execution** — zero garbage-collection pauses, zero reflection overhead on hot serialization paths, and tight async scheduling via `tokio` meant multi-facet catalog queries and GraphQL field resolution felt snappier end to end.

```rust
async fn catalog(
    &self,
    ctx: &Context<'_>,
    filter: CatalogFilter,
    page: PageInput,
) -> Result<CatalogSlice> {
    let state = ctx.data_unchecked::<AppState>();
    catalog::query_titles(&state.db, &state.cache, &filter, page)
        .await
        .map_err(Into::into)
}
```

## The Honest Trade-Off: Rust Is Harder to Write

It would be dishonest to pretend Rust is a free upgrade across the board. **Developing a backend in Rust is noticeably harder and slower than in Spring Boot.**

In Spring Boot, cross-cutting concerns — request-scoped auth context, declarative caching, repository queries, retries, and OpenAPI/GraphQL wiring — are solved problems with decades of conventions. In Rust, you pay upfront during development:

- **Ownership across `async` boundaries** — borrowing data across async resolvers, middleware layers, and spawned tasks forces you to think carefully about `Arc`, lifetimes, and `Send + Sync` bounds.
- **Less magic, more explicit plumbing** — there is no runtime reflection container quietly wiring everything behind `@Autowired`. State, error conversions (`thiserror`), and transaction lifetimes are explicit.
- **Compile times** — clean release builds with heavy proc-macro crates (`sqlx`, `serde`, `async-graphql`) take real time, even with incremental caching and `cargo check`.

> Spring Boot optimizes for the hour you write the feature. Rust optimizes for every hour the server runs afterward.

What makes the friction worth it is **compile-time confidence**. Once `sqlx` verifies every SQL query against the schema and `rustc` accepts your types and error paths, whole categories of production bugs — `NullPointerException`, accidental shared-state races, unhandled failure branches — simply stop happening at 2 a.m.

## My Rule of Thumb Now

Working closely with both stacks gave me a clear boundary for choosing between them:

- **Reach for Java & Spring Boot** when a team needs maximum business-logic velocity, deep enterprise integrations, and runs on infrastructure budgets where a few extra gigabytes of RAM don't move the needle.
- **Reach for Rust** when infrastructure efficiency directly affects your wallet, when tail latency and throughput matter, or when you want a rock-solid binary that runs for months on `< 30 MB` of RAM without babysitting.

For my own products — from **Nexagon**'s real-time telemetry to **KodZuke**'s GraphQL streaming gateway — paying the complexity cost at compile time instead of on the monthly server bill turned out to be the right trade every time.
