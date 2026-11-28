'use client';

import type { CSSProperties } from 'react';
import styles from './IdeShell.module.scss';

/** Static chrome around the page. It never creates an inner scroll container. */
export function WorkspaceFrame() {
  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed left-1 top-2 bottom-[calc(var(--bottom-bar-height)+var(--shell-bottom-gutter))] z-[950] hidden rounded-[8px] border border-[var(--border)] transition-[right] duration-[360ms] ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none xl:block xl:left-2"
        style={
          {
            boxShadow: '0 0 0 100vmax var(--bg)',
            right: 'var(--workspace-reserved-right)',
          } as CSSProperties
        }
      />
      <div
        aria-hidden="true"
        onTransitionEnd={(event) => {
          if (event.propertyName === 'width') window.dispatchEvent(new Event('resize'));
        }}
        className="pointer-events-none fixed inset-y-0 right-0 z-[1] hidden bg-[var(--bg)] transition-[width] duration-[360ms] ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none xl:block"
        style={{ width: 'var(--workspace-reserved-right)' }}
      />
      <div aria-hidden="true" className={styles.frame} />
    </>
  );
}
