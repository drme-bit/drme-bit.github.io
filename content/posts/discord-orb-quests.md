---
title: How I Automated Discord Orb Quests
date: 2026-07-28
category: Dev
featured: true
cover: /images/blog/discord-orb-quests.webp
tags: [Discord, Reverse Engineering, JavaScript, Webpack]
excerpt: A deep-dive into Discord's internal webpack modules and how to spoof quest progress to earn orbs without actually watching videos or playing games.
summary: Reverse-engineering Discord's client internals to automate quest completion — from webpack module extraction to API spoofing.
---

## What are Discord Orbs?

Discord introduced "Orbs" — a virtual currency you earn by completing in-app quests. Watch a sponsored stream for 30 minutes? Earn orbs. Play a featured game for an hour? Earn orbs. These orbs can be spent on profile cosmetics, which makes them genuinely desirable.

The problem: most quests require you to actually sit there and do the thing. Watch a 30-minute stream of a game you don't care about. Leave a game running for an hour. It's tedious, and most people don't have the time or patience for it.

## The Idea

Discord runs entirely in the browser (or Electron, which is just a browser). All the logic — quest tracking, progress reporting, heartbeats — happens in JavaScript. That means it's all accessible, inspectable, and ultimately, spoofable.

The approach is simple: intercept Discord's internal stores and API calls, fake the data they expect, and let the quest system think you're actually doing the thing.

## Step 1: Accessing Webpack Modules

Discord bundles its client with webpack. All the internal modules — stores, utilities, API clients — are accessible through webpack's module system. The trick is to tap into the chunk loading mechanism:

```javascript
let wpRequire = webpackChunkdiscord_app.push(
  [[Symbol()], {}, (r) => r]
);
webpackChunkdiscord_app.pop();
```

This gives us `wpRequire` — a handle to webpack's internal require function. From here, we can iterate over all loaded modules and find the ones we need by looking for specific exported functions.

## Step 2: Finding the Right Stores

Discord uses a Flux-like architecture. Key stores we need:

- **QuestsStore** — holds all quest data, progress, enrollment status
- **RunningGameStore** — tracks which games are running on your system
- **ApplicationStreamingStore** — provides active stream metadata for streaming quests
- **FluxDispatcher** — the event bus that dispatches actions and subscribes to events

Each store is found by scanning webpack modules for their signature methods. Discord's module exports have inconsistent naming (`Z`, `ZP`, `Ay`, etc.) across builds, so we check for both patterns:

```javascript
let QuestsStore = Object.values(wpRequire.c).find(
  (x) => x?.exports?.Z?.__proto__?.getQuest,
)?.exports.Z;
```

## Step 3: Spoofing Each Quest Type

Discord has four main quest types, each requiring a different spoofing strategy.

### WATCH_VIDEO

The simplest one. Discord sends video progress timestamps to their API. We just need to POST fake timestamps at a reasonable pace:

```javascript
await api.post({
  url: `/quests/${quest.id}/video-progress`,
  body: {
    timestamp: Math.min(secondsNeeded, timestamp + Math.random()),
  },
});
```

> **Pacing:** Sending the full timestamp immediately would look suspicious. Instead, we advance by a few seconds every second, simulating real-time playback.

### PLAY_ON_DESKTOP

This one is more involved. Discord checks if a game is running by querying the `RunningGameStore`. We need to:

1. Fetch the application metadata from Discord's API
2. Create a fake game entry with a random PID
3. Monkey-patch `getRunningGames()` to return our fake game
4. Dispatch a `RUNNING_GAMES_CHANGE` event
5. Listen for heartbeat confirmations to track progress

```javascript
const fakeGame = {
  cmdLine: `C:\\Program Files\\${appData.name}\\${execName}`,
  execName,
  hidden: false,
  id: applicationId,
  name: appData.name,
  pid: Math.floor(Math.random() * 30000) + 1000,
  start: Date.now(),
};

RunningGameStore.getRunningGames = () => [fakeGame];
FluxDispatcher.dispatch({
  type: 'RUNNING_GAMES_CHANGE',
  removed: realGames,
  added: [fakeGame],
  games: [fakeGame],
});
```

> **Desktop only:** This only works in the Discord desktop app (Electron), not in the browser. Discord's browser client doesn't have access to the running games API.

### STREAM_ON_DESKTOP

Similar to `PLAY_ON_DESKTOP`, but we spoof the streaming metadata instead. We monkey-patch `getStreamerActiveStreamMetadata()` to return our fake application, then join any voice channel and stream.

```javascript
let realFunc = ApplicationStreamingStore.getStreamerActiveStreamMetadata;
ApplicationStreamingStore.getStreamerActiveStreamMetadata = () => ({
  id: applicationId,
  pid,
  sourceName: null,
});
```

> **Note:** You still need at least one other person in the voice channel for the stream to count. The quest tracks stream duration, not viewer count.

### PLAY_ACTIVITY

The most straightforward spoof. We find a voice channel, then send heartbeats every 20 seconds with a fake stream key until the quest is complete:

```javascript
const channelId = ChannelStore.getSortedPrivateChannels()[0]?.id;
const streamKey = `call:${channelId}:1`;

while (true) {
  const res = await api.post({
    url: `/quests/${quest.id}/heartbeat`,
    body: { stream_key: streamKey, terminal: false },
  });
  if (res.body.progress.PLAY_ACTIVITY.value >= secondsNeeded) break;
  await new Promise((r) => setTimeout(r, 20000));
}
```

## Putting It All Together

The full script chains all quests sequentially — finish one, move to the next. It handles both `taskConfig` v1 and v2 formats, respects enrollment timestamps to avoid suspicious speed, and automatically cleans up monkey-patches when each quest completes.

The entire thing runs in the browser console (or injected via a userscript). No external tools, no modified clients — just JavaScript executing in the same context the client already uses.

## The Ethical Gray Zone

Is this cheating? Technically, yes. Discord's quest system is designed to drive engagement with sponsored content, and bypassing that defeats the purpose. On the other hand:

- It doesn't harm other users
- It doesn't exploit any security vulnerability
- It uses only the APIs and modules Discord itself provides
- The orbs have negligible real-world value

Discord could patch this at any time by validating quest progress server-side more strictly, checking for monkey-patched stores, or rate-limiting progress reports.

## Conclusion

Reverse-engineering Discord's client internals was the real payoff here. The orbs were just motivation. Understanding how a complex web application manages state, communicates with its backend, and handles real-time events is genuinely valuable knowledge — and it all started with wanting to skip a 30-minute video.
