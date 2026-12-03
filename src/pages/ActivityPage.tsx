/**
 * ActivityPage — searchable list of income/expense transactions.
 * Chips filter by type; optional category chips; Field searches description/category.
 */
import { useMemo, useState } from 'react';
import { Text, View } from 'react-native';
import { Plus } from 'lucide-react-native';
import { TransactionList } from '../components/finance/TransactionList';
import { ActionLink, Button, Chips, Field, Loading, Notice, Stack } from '../components/ui';
import { expenseCategories, incomeCategories } from '../constants/finance';
import { useRequest } from '../hooks/useRequest';
import type { Api } from '../services/api';
import { space, style } from '../theme';
import type { ActivityFilter, Period, Transaction, TransactionType } from '../types/finance';
import { label } from '../utils/labels';

export function ActivityPage({
  api, period, rows, error, refresh, filter, onFilter, onOpen, onAdd,
}: {
  api: Api | null;
  period: Period;
  rows?: Transaction[];
  error?: string;
  refresh: () => void;
  filter: ActivityFilter;
  onFilter: (filter: ActivityFilter) => void;
  onOpen: (row: Transaction) => void;
  onAdd: () => void;
}) {
  const [query, setQuery] = useState('');
  const [categoriesOpen, setCategoriesOpen] = useState(!!filter.category);
  const { month, year } = period;
  const { type, category } = filter;
  const request = useMemo(() => api && (type || category)
    ? () => api.transactions({ month, year }, (type || undefined) as TransactionType | undefined, category || undefined)
    : undefined, [api, month, year, type, category, rows]);
  const filtered = useRequest(`${year}-${month}-${type}-${category}`, request);
  const available = request ? filtered.value : api ? rows : rows?.filter(row => (!type || row.type === type) && (!category || row.category === category));
  const search = query.trim().toLowerCase();
  const visible = available?.filter(row => !search || `${row.description} ${label(row.category)} ${label(row.paymentMethod)}`.toLowerCase().includes(search));
  const message = request ? filtered.error : error;
  const categoryOptions = type === 'income' ? incomeCategories : type === 'expense' ? expenseCategories : [...new Set([...expenseCategories, ...incomeCategories])];

  return (
    <Stack gap={space.md}>
      <View style={{ alignSelf: 'flex-end' }}>
        <Button label="Add transaction" icon={Plus} compact onPress={onAdd} />
      </View>
      <Field label="Search activity" value={query} onChangeText={setQuery} placeholder="Description, category or payment method" />
      <View style={style.between}>
        <Chips
          selected={type}
          items={[{ label: 'All', value: '' }, { label: 'Income', value: 'income' }, { label: 'Expenses', value: 'expense' }]}
          onSelect={next => onFilter({ type: next, category: '' })}
        />
        <ActionLink onPress={() => setCategoriesOpen(open => !open)}>{categoriesOpen ? 'Hide filters' : 'Categories'}</ActionLink>
      </View>
      {categoriesOpen && (
        <Chips
          selected={category}
          items={[{ label: 'All categories', value: '' }, ...categoryOptions.map(value => ({ label: label(value), value }))]}
          onSelect={next => onFilter({ type, category: next })}
        />
      )}
      {message ? <Notice text={message} retry={request ? filtered.retry : refresh} /> : visible ? (
        <Stack gap={space.sm}>
          <TransactionList rows={visible} onOpen={onOpen} emptyTitle={search || type || category ? 'No matching transactions' : 'No transactions this month'} />
          {available?.length === 100 && <Text style={style.caption}>Showing the 100 most recent matching transactions.</Text>}
        </Stack>
      ) : <Loading />}
    </Stack>
  );
}
