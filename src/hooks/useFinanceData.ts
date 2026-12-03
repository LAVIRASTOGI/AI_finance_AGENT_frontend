import { useCallback, useEffect, useState } from 'react';
import type { Api } from '../services/api';
import { sampleData } from '../services/demoService';
import type { FinanceData, Period } from '../types/finance';
import { errorMessage } from '../utils/errors';

type Resources = Partial<FinanceData>;
type Snapshot = { api: Api | null; month: number; year: number; data: Resources; errors: Partial<Record<keyof FinanceData, string>> };

export function useFinanceData(api: Api | null, period: Period) {
  const { month, year } = period;
  const [snapshot, setSnapshot] = useState<Snapshot>();
  const [revision, setRevision] = useState(0);
  const [completed, setCompleted] = useState(-1);
  const refresh = useCallback(() => setRevision(value => value + 1), []);
  useEffect(() => {
    if (!api) return;
    let active = true;
    const selected = { month, year };
    const requests = {
      summary: api.summary(selected), categories: api.categories(selected), allocation: api.allocation(selected),
      transactions: api.transactions(selected), budgets: api.budgets(selected), investments: api.investments(), goals: api.goals(),
    };
    const keys = Object.keys(requests) as (keyof FinanceData)[];
    void Promise.allSettled(keys.map(key => requests[key])).then(results => {
      if (!active) return;
      const data = Object.fromEntries(results.flatMap((result, index) => result.status === 'fulfilled' ? [[keys[index], result.value]] : [])) as Resources;
      const errors = Object.fromEntries(results.flatMap((result, index) => result.status === 'rejected' ? [[keys[index], errorMessage(result.reason)]] : []));
      setSnapshot({ api, month, year, data, errors });
      setCompleted(revision);
    });
    return () => { active = false; };
  }, [api, month, year, revision]);

  const matches = snapshot?.api === api && snapshot.month === month && snapshot.year === year;
  return {
    data: (api ? matches ? snapshot.data : {} : sampleData(period)) as Resources,
    errors: api && matches ? snapshot.errors : {},
    loading: api !== null && (!matches || revision !== completed),
    refresh,
  };
}
