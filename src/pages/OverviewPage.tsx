/**
 * OverviewPage — home dashboard for the selected month.
 * Layout: summary + metrics + actions | spending + savings | recent activity
 * On wide screens (width >= 770) the two columns sit side by side.
 */
import { StyleSheet, View } from 'react-native';
import { Plus, Sparkles } from 'lucide-react-native';
import { AssistantBanner, Metrics, Savings, Spending, SummaryCard } from '../components/finance/OverviewCards';
import { TransactionList } from '../components/finance/TransactionList';
import { ActionLink, Button, Loading, Notice, Section, Stack } from '../components/ui';
import { grow, space, style } from '../theme';
import type { Category, Holding, Summary, Transaction } from '../types/finance';

type OverviewProps = {
  summary?: Summary; categories?: Category[]; investments?: Holding[]; transactions?: Transaction[];
  summaryError?: string; categoryError?: string; investmentError?: string; activityError?: string;
  loading: boolean; wide: boolean; hidden: boolean; onToggle: () => void; onRefresh: () => void;
  onAdd: () => void; onChat: () => void; onActivity: () => void; onPortfolio: () => void;
  onCategory: (category: string) => void; onOpen: (row: Transaction) => void;
};

export function OverviewPage({
  summary, categories, investments, transactions, summaryError, categoryError, investmentError, activityError,
  loading, wide, hidden, onToggle, onRefresh, onAdd, onChat, onActivity, onPortfolio, onCategory, onOpen,
}: OverviewProps) {
  return (
    <Stack gap={space.lg}>
      <View style={[design.columns, wide && design.wide]}>
        <Stack gap={space.md} style={[design.column, wide && design.wideColumn]}>
          {summaryError && <Notice text={summaryError} retry={onRefresh} />}
          <SummaryCard summary={summary} hidden={hidden} onToggle={onToggle} />
          <Metrics summary={summary} hidden={hidden} />
          <View style={[style.row, { alignItems: 'stretch' }]}>
            <View style={grow}><Button label="Add transaction" icon={Plus} onPress={onAdd} /></View>
            <View style={grow}><Button label="Ask AI" icon={Sparkles} variant="secondary" onPress={onChat} /></View>
          </View>
        </Stack>
        <Stack gap={space.md} style={[design.column, wide && design.wideColumn]}>
          <Section title="Spending breakdown">
            {categoryError ? <Notice text={categoryError} retry={onRefresh} /> : categories ? <Spending categories={categories} onCategory={onCategory} /> : <Loading />}
          </Section>
          <Section title="Your savings">
            {investmentError ? <Notice text={investmentError} retry={onRefresh} /> : investments ? <Savings investments={investments} hidden={hidden} onOpen={onPortfolio} /> : <Loading />}
          </Section>
          {wide && <AssistantBanner onPress={onChat} />}
        </Stack>
      </View>
      <Section title="Recent activity" action={<ActionLink onPress={onActivity}>View all</ActionLink>}>
        {activityError ? <Notice text={activityError} retry={onRefresh} /> : transactions ? <TransactionList rows={transactions.slice(0, 4)} onOpen={onOpen} /> : <Loading />}
      </Section>
      {!wide && <AssistantBanner onPress={onChat} />}
      {loading && transactions && <Loading label="Refreshing" />}
    </Stack>
  );
}

const design = StyleSheet.create({
  column: { minWidth: 0 },
  wideColumn: { flex: 1 },
  columns: { gap: space.lg },
  wide: { flexDirection: 'row', alignItems: 'flex-start' },
});
