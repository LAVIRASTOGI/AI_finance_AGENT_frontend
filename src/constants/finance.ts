/**
 * Finance dropdown / chip options — must stay in sync with the backend enums.
 * These power Add Transaction, Budgets, Investments, Activity filters, etc.
 *
 * label() in utils/labels.ts turns snake_case values into readable UI text
 * (e.g. personal_care → "Personal care", emi → "EMI").
 */
import type { ActivityFilter } from '../types/finance';

export const transactionTypes = ['income', 'expense'];

export const incomeCategories = [
  'salary',
  'freelance',
  'business',
  'rental_income',
  'interest',
  'dividend',
  'bonus',
  'commission',
  'refund',
  'cashback',
  'pension',
  'stipend',
  'gift',
  'reimbursement',
  'other',
];

export const expenseCategories = [
  'food',
  'groceries',
  'rent',
  'shopping',
  'travel',
  'healthcare',
  'entertainment',
  'utilities',
  'electricity_bill',
  'gas',
  'water_bill',
  'internet',
  'mobile',
  'education',
  'emi',
  'loan_payment',
  'insurance',
  'transport',
  'fuel',
  'subscriptions',
  'personal_care',
  'self_care',
  'household',
  'clothing',
  'dining_out',
  'gifts',
  'donations',
  'taxes',
  'fees',
  'maintenance',
  'pet_care',
  'childcare',
  'other',
];

export const investmentTypes = [
  'ppf',
  'epf',
  'mutual_fund',
  'index_fund',
  'etf',
  'fd',
  'rd',
  'nps',
  'sukanya_samriddhi',
  'scss',
  'post_office',
  'stocks',
  'crypto',
  'gold',
  'silver',
  'bonds',
  'corporate_bonds',
  'government_securities',
  'ulip',
  'insurance_savings',
  'reits',
  'real_estate',
  'savings_account',
  'emergency_fund',
  'other',
];

export const investmentModes = ['sip', 'lumpsum', 'manual'];
export const investmentTransactionTypes = ['contribution', 'withdrawal'];
export const frequencies = ['weekly', 'monthly', 'quarterly', 'yearly', 'none'];
export const paymentMethods = ['cash', 'upi', 'credit_card', 'debit_card', 'bank_transfer', 'other'];
export const recordSources = ['manual', 'ai'];
export const investmentStatuses = ['active', 'closed', 'matured'];
export const goalStatuses = ['active', 'completed', 'cancelled'];
export const priorities = ['low', 'medium', 'high'];

export const noFilter: ActivityFilter = { type: '', category: '' };
