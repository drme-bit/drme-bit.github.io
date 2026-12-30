'use client';

import { useEffect, useRef } from 'react';
import styles from './IdeShell.module.scss';

/** Static chrome around the page. It never creates an inner scroll container. */
export function WorkspaceFrame() {
  const gutterRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = gutterRef.current;
    if (!element) return;
    const onTransitionEnd = (event: TransitionEvent) => {
      if (event.propertyName === 'width') window.dispatchEvent(new Event('resize'));
    };
    element.addEventListener('transitionend', onTransitionEnd);
    return () => element.removeEventListener('transitionend', onTransitionEnd);
  }, []);

  return (
    <>
      <div
        aria-hidden="true"
        data-workspace-frame=""
        data-shell-desktop=""
        className="z-[950]"
        style={{ boxShadow: '0 0 0 32px var(--bg)' }}
      />
      <div
        ref={gutterRef}
        aria-hidden="true"
        data-workspace-gutter=""
        data-shell-desktop=""
        className="z-[1]"
      />
      <div aria-hidden="true" className={styles.frame} />
    </>
  );
}
