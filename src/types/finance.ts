export type Period = { month: number; year: number };
export type TransactionType = 'income' | 'expense';
export type Entry = { _id: string; type: string; amountInPaise: number; date: string; paymentMethod: string; source: string; description?: string };
export type Transaction = Entry & { type: TransactionType; category: string; description: string };
export type Summary = Period & { currency: string; totalIncome: number; totalExpenses: number; netSavings: number; totalContributions: number; totalWithdrawals: number; netAllocation: number; unallocatedSavings: number; savingsRate: number | null };
export type Category = { category: string; amount: number; transactionCount: number };
export type Allocation = { type: string; contributions: number; withdrawals: number; netAllocation: number };
export type Budget = Period & { _id: string; category: string; limit: number; spent: number; remaining: number; usedPercentage: number; exceeded: boolean };
export type Investment = { _id: string; name: string; type: string; provider?: string; investmentMode: string; frequency: string; startDate: string; maturityDate?: string; status: string; notes?: string; recurringAmountInPaise: number; currentValueInPaise?: number; valuationDate?: string };
export type Holding = Investment & { contributions: number; withdrawals: number; netContributions: number };
export type Goal = { _id: string; name: string; description?: string; investmentId: string; targetDate?: string; priority: string; status: string; targetAmount: number; savedAmount: number; remainingAmount: number; progressPercentage: number; targetReached: boolean };

export type FinanceData = {
  summary: Summary; categories: Category[]; allocation: Allocation[]; transactions: Transaction[];
  budgets: Budget[]; investments: Holding[]; goals: Goal[];
};

export type ActivityFilter = { type: string; category: string };
