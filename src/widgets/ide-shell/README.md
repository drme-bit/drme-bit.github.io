# IDE shell

Composition root for the app chrome. Providers stay outside; this module only
arranges the frame, the page window, the right dock and the status strip.

```
ide-shell/
  ui/          shell composition, static frame, main window wrapper
  sidebar/     dock: rail + panel host + navigation
  panels/      dock contents (explore, preferences, portfolio menu)
  status-bar/  flat bottom strip, IDE-context + environment read models
  windows/     shared ContentWindow frame used by the main window
  model/       layout numbers shared by frame / dock / status bar
```

Rules of thumb:

- `ui/IdeShell.tsx` is the only place that assembles the shell. Add a new
  surface there, not inside a panel or a page.
- Geometry lives in `model/layout.ts` and global CSS tokens. Do not duplicate
  dock widths or gaps in components.
- `status-bar` is a thin view over two read models: `useIdeContext` and
  `useEnvironment`. `readModel.ts` owns the pure scroll logic (section id +
  label and per-section progress from one 35%-viewport reading line); the hook
  only adapts it to React and adds `branch@sha`. `useEnvironment` reads the
  Kyiv clock, theme, font size and Next/TS versions. Build values come from
  `buildInfo.ts`, injected by `next.config.ts` — never add GitHub metrics or
  random tokens here.
- Status fields carry small leading icons; groups are split by hairline
  separators. Keep every field `items-center` so glyphs stay optically centered
  in the 28/32px strip. Section icons follow the sidebar glyphs for the same
  id (`about → User`, `experience → Briefcase`, `projects → FolderClosed`,
  `blog → BookOpen`, `reviews → Message`, `contact → Envelope`, otherwise
  `FileText`).
- The section label is uppercase mono with `0.1em` tracking and no `section`
  prefix — the glyph carries that context, like every other status field.
- The read meter hangs **under** the section label (absolutely positioned), so
  adding it never shifts the label off the shared optical line. It spans the
  full width of the section field; keep it inside the strip.
- The strip spans the viewport; the dock stops at its top edge. Panels own
  their content and navigation callbacks; the dock owns open state, resizing
  and gestures. Keep `--bottom-bar-height`, `--shell-bottom-gutter` and
  `--mobile-dock-width` as the single source of truth for those boundaries; the
  strip uses the gutter as its bottom padding so its content sits halfway
  between the frame bottom and the page bottom.
