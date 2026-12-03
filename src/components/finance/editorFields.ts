import { expenseCategories, frequencies, goalStatuses, incomeCategories, investmentModes, investmentStatuses, investmentTypes, paymentMethods, priorities } from '../../constants/finance';
import type { Editor } from '../../types/editor';
import type { Goal, Holding, Period } from '../../types/finance';
import { dateInput, defaultDateForPeriod, formatMonth } from '../../utils/date';

type Option = { label: string; value: string };
type FormField = { key: string; label: string; initial?: string; options?: string[] | Option[]; kind?: 'decimal' | 'date' | 'text' | 'notes'; required?: boolean; zero?: boolean; clear?: boolean };
type FormSpec = { title: string; fields: FormField[]; detail?: string; blocked?: string };

const amount = (key: string, title: string, initial?: number, required = true, zero = false): FormField => ({ key, label: title, kind: 'decimal', initial: initial?.toString(), required, zero });
const choose = (key: string, title: string, options: string[] | Option[], initial?: string): FormField => ({ key, label: title, options, initial, required: true });
const date = (key: string, title: string, initial?: string, clear = false): FormField => ({ key, label: title, kind: 'date', initial: initial ? dateInput(initial) : undefined, clear });
const notes = (key: string, title: string, initial?: string, clear = false): FormField => ({ key, label: title, kind: 'notes', initial, clear });

export function getEditorFields(editor: Editor, period: Period, investments?: Holding[], goals?: Goal[], transactionType = 'expense'): FormSpec {
  switch (editor.kind) {
    case 'transaction': {
      const item = editor.record;
      const categories = transactionType === 'income' ? incomeCategories : expenseCategories;
      return { title: item ? 'Edit transaction' : 'Add transaction', fields: [
        choose('type', 'Transaction type', ['expense', 'income'], item?.type ?? 'expense'),
        amount('amount', 'Amount (₹)', item ? item.amountInPaise / 100 : undefined),
        choose('category', 'Category', categories, item && categories.includes(item.category) ? item.category : categories[0]),
        { key: 'description', label: 'Description', initial: item?.description, required: true },
        { ...date('date', 'Transaction date', item?.date), initial: item ? dateInput(item.date) : defaultDateForPeriod(period), required: true },
        choose('paymentMethod', 'Payment method', paymentMethods, item?.paymentMethod ?? 'other'),
      ] };
    }
    case 'budget':
      return { title: editor.record ? 'Edit budget' : 'Set a budget', detail: formatMonth(period), fields: [
        ...(editor.record ? [] : [choose('category', 'Category', ['all', ...expenseCategories], 'all')]),
        amount('limit', 'Monthly limit (₹)', editor.record?.limit),
      ] };
    case 'investment': {
      const item = editor.record;
      return { title: item ? 'Edit investment' : 'Add investment', fields: [
        { key: 'name', label: 'Account name', initial: item?.name, required: true },
        ...(item ? [] : [choose('type', 'Investment type', investmentTypes, 'mutual_fund')]),
        { key: 'provider', label: 'Provider', initial: item?.provider, clear: !!item },
        choose('investmentMode', 'Investment mode', investmentModes, item?.investmentMode ?? 'manual'),
        choose('frequency', 'Frequency', frequencies, item?.frequency ?? 'none'),
        amount('recurringAmount', 'Recurring amount (₹)', item ? item.recurringAmountInPaise / 100 : undefined, false, true),
        date('startDate', 'Start date', item?.startDate),
        date('maturityDate', 'Maturity date', item?.maturityDate, !!item),
        ...(item ? [choose('status', 'Status', investmentStatuses, item.status), amount('currentValue', 'Current value (₹)', item.currentValueInPaise === undefined ? undefined : item.currentValueInPaise / 100, false, true)] : []),
        notes('notes', 'Notes', item?.notes, !!item),
      ] };
    }
    case 'goal': {
      const item = editor.record;
      const linked = new Set(goals?.map(goal => goal.investmentId));
      const accounts = (investments ?? []).filter(account => account.status === 'active' && !linked.has(account._id)).map(account => ({ label: account.name, value: account._id }));
      const blocked = item || accounts.length ? undefined : 'Create an active investment without a linked goal to continue.';
      return { title: item ? 'Edit savings goal' : 'New savings goal', blocked, fields: [
        { key: 'name', label: 'Goal name', initial: item?.name, required: true },
        amount('targetAmount', 'Target amount (₹)', item?.targetAmount),
        ...(item ? [] : [choose('investmentId', 'Linked investment', accounts, accounts[0]?.value)]),
        date('targetDate', 'Target date', item?.targetDate, !!item),
        choose('priority', 'Priority', priorities, item?.priority ?? 'medium'),
        ...(item ? [choose('status', 'Status', goalStatuses, item.status)] : []),
        notes('description', 'Description', item?.description, !!item),
      ] };
    }
    case 'investment-entry':
    case 'goal-entry': {
      const isInvestment = editor.kind === 'investment-entry';
      const types = editor.status === 'active' ? ['contribution', 'withdrawal'] : ['withdrawal'];
      return { title: isInvestment ? 'Record investment activity' : 'Record goal contribution', detail: editor.name, fields: [
        ...(isInvestment ? [choose('type', 'Activity type', types, types[0])] : []),
        amount('amount', 'Amount (₹)'),
        { ...date('date', 'Transaction date'), initial: defaultDateForPeriod(period), required: true },
        choose('paymentMethod', 'Payment method', paymentMethods, 'other'),
        notes('description', 'Description'),
      ] };
    }
  }
}
