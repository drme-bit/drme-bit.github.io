/** Shared shell geometry. Keep layout numbers in one place so the frame,
 * sidebar and status bar cannot drift apart when the dock changes. */

export const DOCK_RESERVED_WIDTH = 56;
export const PANEL_GUTTER = 16;

export function workspaceReservedRight(open: boolean, panelWidth: number): number {
  return open ? panelWidth + DOCK_RESERVED_WIDTH + PANEL_GUTTER : DOCK_RESERVED_WIDTH;
}
