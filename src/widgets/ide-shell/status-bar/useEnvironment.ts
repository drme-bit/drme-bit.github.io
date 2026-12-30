'use client';

import { useEffect, useState } from 'react';

const TIME_ZONE = 'Europe/Kyiv';

function formatTime(): string {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: TIME_ZONE,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(new Date());
}

/** Local clock shown alongside the project stack in the status strip. */
export function useEnvironment() {
  const [time, setTime] = useState<string | null>(null);

  useEffect(() => {
    const update = () => setTime(formatTime());
    update();
    const id = window.setInterval(update, 15_000);
    return () => window.clearInterval(id);
  }, []);

  return { time: time ?? '--:--' };
}
