'use client';

import type { ReactNode } from 'react';
import { ContentWindow } from '../windows';

/** The page surface. Owns only workspace margins and the shared window frame. */
export function MainWindow({ children }: { children: ReactNode }) {
  return (
    <div data-workspace-main="">
      <ContentWindow id="main" tone="quiet" className="min-w-0 overflow-clip rounded-[8px]">
        {children}
      </ContentWindow>
    </div>
  );
}
