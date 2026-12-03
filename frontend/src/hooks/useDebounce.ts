import { useEffect, useState } from 'react';

/**
 * Delays updating the returned value until `delayMs` has elapsed
 * since the last change to `value`.
 */
export function useDebounce<T>(value: T, delayMs = 300): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return debounced;
}
