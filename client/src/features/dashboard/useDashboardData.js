import { useCallback, useEffect, useState } from 'react';
import { loadDashboardSource } from './dashboardService.js';

export function useDashboardData() {
  const [state, setState] = useState({ data: null, loading: true, error: null });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    loadDashboardSource()
      .then((data) => { if (!cancelled) setState({ data, loading: false, error: null }); })
      .catch((error) => { if (!cancelled) setState({ data: null, loading: false, error }); });
    return () => { cancelled = true; };
  }, [attempt]);

  const reload = useCallback(() => {
    setState({ data: null, loading: true, error: null });
    setAttempt((n) => n + 1);
  }, []);

  return { ...state, reload };
}
