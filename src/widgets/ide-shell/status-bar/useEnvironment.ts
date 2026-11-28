'use client';

import { useEffect, useState } from 'react';
import { THEMES, useTheme } from '@/app/providers/ThemeProvider';
import { BUILD_INFO } from './buildInfo';

const TIME_ZONE = 'Europe/Kyiv';

function formatTime(): string {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: TIME_ZONE,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(new Date());
}

/** Local clock and the editor-like settings shown in the status strip. */
export function useEnvironment() {
  const { theme, fontSize } = useTheme();
  const [time, setTime] = useState<string | null>(null);

  useEffect(() => {
    const update = () => {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- clock starts after hydration.
      setTime(formatTime());
    };
    update();
    const id = window.setInterval(update, 15_000);
    return () => window.clearInterval(id);
  }, []);

  return {
    time: time ?? '--:--',
    themeId: theme,
    theme: THEMES.find((item) => item.id === theme)?.label.toLowerCase() ?? theme,
    fontSize: fontSize.toUpperCase(),
    next: BUILD_INFO.next,
    ts: BUILD_INFO.ts,
  };
}
