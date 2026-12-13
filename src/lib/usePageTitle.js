import { useEffect } from 'react';

// Per-page <title>, e.g. "Least squares · Regression · DS Lab".
export function usePageTitle(...parts) {
  const title = [...parts.filter(Boolean), 'DS Lab'].join(' · ');
  useEffect(() => {
    document.title = title;
  }, [title]);
}
