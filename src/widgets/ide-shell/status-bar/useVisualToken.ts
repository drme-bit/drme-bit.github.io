'use client';

import { useEffect, useState } from 'react';

const TOKEN_BYTES = 4;
const REFRESH_MS = 5000;
const PLACEHOLDER = '--------';

function randomHex(): string {
  const bytes = new Uint8Array(TOKEN_BYTES);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

/** Decorative, non-semantic build token — never used for identity or security. */
export function useVisualToken(): string {
  const [token, setToken] = useState(PLACEHOLDER);

  useEffect(() => {
    const refresh = () => {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- decorative token starts after hydration.
      setToken(randomHex());
    };
    refresh();
    const id = window.setInterval(refresh, REFRESH_MS);
    return () => window.clearInterval(id);
  }, []);

  return token;
}
