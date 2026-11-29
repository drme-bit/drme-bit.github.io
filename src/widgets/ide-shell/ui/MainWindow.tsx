'use client';

import type { ReactNode } from 'react';
import { ContentWindow } from '../windows';
import styles from './IdeShell.module.scss';

/** The page surface. Owns only workspace margins and the shared window frame. */
export function MainWindow({ children }: { children: ReactNode }) {
  return (
    <div
      className={`${styles.content} ml-1 mr-[52px] min-w-0 pt-[max(8px,env(safe-area-inset-top))] pb-[calc(var(--bottom-bar-height)+var(--shell-bottom-gutter))] transition-[margin] duration-[360ms] ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none max-[767px]:ml-2 max-[767px]:mr-[calc(var(--mobile-dock-width)+var(--shell-bottom-gutter))] max-[767px]:pt-2 xl:ml-2 xl:mr-[var(--workspace-reserved-right)] xl:pt-2`}
    >
      <ContentWindow id="main" tone="quiet" className="min-w-0 overflow-clip rounded-[8px]">
        {children}
      </ContentWindow>
    </div>
  );
}
