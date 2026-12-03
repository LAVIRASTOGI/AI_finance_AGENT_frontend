import type { Category, Entry, FinanceData, Goal, Holding, Period, Transaction } from '../types/finance';
import { currentPeriod, formatMonth } from '../utils/date';
import { label } from '../utils/labels';
import { money } from '../utils/money';

const sampleInvestments: Holding[] = [
  { _id: 'fund', name: 'Nifty 50 Index Fund', provider: 'Index portfolio', type: 'mutual_fund', status: 'active', investmentMode: 'sip', frequency: 'monthly', startDate: '2025-09-02', recurringAmountInPaise: 500000, currentValueInPaise: 5590000, contributions: 5300000, withdrawals: 0, netContributions: 5300000 },
  { _id: 'reserve', name: 'Emergency Reserve', provider: 'Savings account', type: 'emergency_fund', status: 'active', investmentMode: 'manual', frequency: 'none', startDate: '2025-06-01', recurringAmountInPaise: 0, contributions: 6000000, withdrawals: 0, netContributions: 6000000 },
  { _id: 'travel', name: 'Travel Fund', type: 'savings_account', status: 'active', investmentMode: 'manual', frequency: 'none', startDate: '2025-10-01', recurringAmountInPaise: 0, contributions: 2550000, withdrawals: 0, netContributions: 2550000 },
];

const sampleGoals: Goal[] = [
  { _id: 'goal-1', name: 'Emergency fund', investmentId: 'reserve', priority: 'high', status: 'active', targetAmount: 100000, savedAmount: 60000, remainingAmount: 40000, progressPercentage: 60, targetReached: false },
  { _id: 'goal-2', name: 'Holiday getaway', investmentId: 'travel', priority: 'medium', status: 'active', targetAmount: 45000, savedAmount: 25500, remainingAmount: 19500, progressPercentage: 56.67, targetReached: false },
];

const sampleEntries: [number, string, string, number, string][] = [
  [24, 'Weekend coffee', 'food', 450, 'upi'],
  [22, 'Freelance project', 'freelance', 7500, 'bank_transfer'],
  [19, 'Weekly groceries', 'groceries', 1840, 'debit_card'],
  [16, 'Metro card recharge', 'transport', 680, 'upi'],
  [14, 'Internet and electricity', 'utilities', 1790, 'upi'],
  [11, 'Dinner with friends', 'food', 2380, 'credit_card'],
  [9, 'Home essentials', 'shopping', 3410, 'credit_card'],
  [6, 'Grocery run', 'groceries', 2100, 'upi'],
  [3, 'Apartment rent', 'rent', 15200, 'bank_transfer'],
  [1, 'Monthly salary', 'salary', 68000, 'bank_transfer'],
];

function sampleDate({ month, year }: Period, day: number) {
  return new Date(Date.UTC(year, month - 1, day, 7)).toISOString();
}

export function demoHistory(id: string, period?: Period): Entry[] {
  const now = currentPeriod();
  const selected = period ?? now;
  const offset = (now.year - selected.year) * 12 + now.month - selected.month;
  if (period && (offset < 0 || offset >= 3)) return [];
  const amount = id === 'fund' ? 5000 : id === 'reserve' ? 3000 : 2000;
  return [{ _id: `contribution-${id}`, type: 'contribution', description: 'Monthly contribution', amountInPaise: amount * 100, date: sampleDate(selected, 7), paymentMethod: 'bank_transfer', source: 'manual' }];
}

export function sampleData(period: Period): FinanceData {
  const now = currentPeriod();
  const offset = (now.year - period.year) * 12 + now.month - period.month;
  const populated = offset >= 0 && offset < 3;
  const transactions: Transaction[] = populated ? sampleEntries.map(([day, description, category, amount, paymentMethod], index) => ({
    _id: `sample-${period.year}-${period.month}-${index}`, type: ['salary', 'freelance'].includes(category) ? 'income' : 'expense',
    amountInPaise: (category === 'salary' || category === 'rent' ? amount : Math.round(amount * (1 - offset * 0.09))) * 100,
    category, description, paymentMethod, date: sampleDate(period, day), source: 'manual',
  })) : [];
  const totals = (type: string) => transactions.reduce((total, transaction) => total + (transaction.type === type ? transaction.amountInPaise / 100 : 0), 0);
  const totalIncome = totals('income');
  const totalExpenses = totals('expense');
  const netSavings = totalIncome - totalExpenses;
  const totalContributions = populated ? 10000 : 0;
  const byCategory = new Map<string, Category>();
  for (const entry of transactions) {
    if (entry.type !== 'expense') continue;
    const category = byCategory.get(entry.category) ?? { category: entry.category, amount: 0, transactionCount: 0 };
    category.amount += entry.amountInPaise / 100;
    category.transactionCount += 1;
    byCategory.set(entry.category, category);
  }
  const categories = [...byCategory.values()].sort((first, second) => second.amount - first.amount);
  const budgets = populated ? [['all', 35000], ['food', 4500], ['shopping', 5500]].map(([key, value]) => {
    const category = String(key);
    const limit = Number(value);
    const spent = category === 'all' ? totalExpenses : byCategory.get(category)?.amount ?? 0;
    return { ...period, _id: `budget-${category}`, category, limit, spent, remaining: limit - spent, usedPercentage: spent / limit * 100, exceeded: spent > limit };
  }) : [];
  return {
    summary: { ...period, currency: 'INR', totalIncome, totalExpenses, netSavings, totalContributions, totalWithdrawals: 0, netAllocation: totalContributions, unallocatedSavings: netSavings - totalContributions, savingsRate: totalIncome ? netSavings / totalIncome * 100 : null },
    categories, transactions, budgets, investments: sampleInvestments, goals: sampleGoals,
    allocation: populated ? [
      { type: 'mutual_fund', contributions: 5000, withdrawals: 0, netAllocation: 5000 },
      { type: 'emergency_fund', contributions: 3000, withdrawals: 0, netAllocation: 3000 },
      { type: 'savings_account', contributions: 2000, withdrawals: 0, netAllocation: 2000 },
    ] : [],
  };
}

export function demoReply(index: number, period: Period, data: Partial<FinanceData>) {
  const month = formatMonth(period);
  if (index === 0 && data.summary) {
    const summary = data.summary;
    return `In ${month}, sample income was **${money(summary.totalIncome)}** and expenses were **${money(summary.totalExpenses)}**. Net savings were **${money(summary.netSavings)}**, with **${money(summary.unallocatedSavings)}** left after net investment activity.`;
  }
  if (index === 1) {
    const rows = data.categories?.slice(0, 3) ?? [];
    return rows.length ? `Top sample expenses for ${month}:\n\n${rows.map(row => `• **${label(row.category)}** — ${money(row.amount)}`).join('\n')}` : `There are no sample expenses for ${month}.`;
  }
  const goals = data.goals ?? [];
  return goals.length ? `Here’s how the sample goals are progressing:\n\n${goals.map(goal => `• **${goal.name}** — ${money(goal.savedAmount)} saved of ${money(goal.targetAmount)} (${Math.round(goal.progressPercentage)}%).`).join('\n')}` : 'There are no sample goals.';
}
