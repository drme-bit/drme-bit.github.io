# IDE shell

Composition root for the app chrome. Providers stay outside; this module only
arranges the frame, the page window, the right dock and the status strip.

```
ide-shell/
  ui/          shell composition, static frame, main window wrapper
  sidebar/     dock: rail + panel host + navigation
  panels/      dock contents (explore, preferences, portfolio menu)
  status-bar/  flat bottom strip, GitHub read model, decorative token hook
  windows/     shared ContentWindow frame used by the main window
  model/       layout numbers shared by frame / dock / status bar
```

Rules of thumb:

- `ui/IdeShell.tsx` is the only place that assembles the shell. Add a new
  surface there, not inside a panel or a page.
- Geometry lives in `model/layout.ts` and global CSS tokens. Do not duplicate
  dock widths or gaps in components.
- `status-bar` depends on profile + GitHub data only; it must not read sidebar
  state. The strip spans the viewport; the dock stops at its top edge.
- Panels own their content and navigation callbacks; the dock owns open state,
  resizing and gestures. Keep `--bottom-bar-height` as the single source of
  truth for that boundary.
