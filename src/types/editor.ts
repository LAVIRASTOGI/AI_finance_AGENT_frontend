import type { Budget, Goal, Investment, Transaction } from '../types/finance';

export type Editor =
  | { kind: 'transaction'; record?: Transaction }
  | { kind: 'budget'; record?: Budget }
  | { kind: 'investment'; record?: Investment }
  | { kind: 'goal'; record?: Goal }
  | { kind: 'investment-entry' | 'goal-entry'; id: string; name: string; status?: string };

export type FinancePageActions = { open: (editor: Editor) => void; refresh: () => void; errors: Record<string, string | undefined> };
