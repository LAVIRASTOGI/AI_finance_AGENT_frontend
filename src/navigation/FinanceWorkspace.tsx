/**
 * FinanceWorkspace — main logged-in / demo shell after AuthGate.
 *
 * Screen layout (top → bottom):
 *   SafeAreaView
 *     AppHeader          (logo + settings / sign in)
 *     Main content       (Ask AI OR scrollable Overview/Activity/Plan/Portfolio)
 *     Toast (optional)
 *     BottomTabs         (hidden while keyboard is open on Ask AI)
 *     Dialogs / sheets   (settings, period picker, editors…)
 *
 * React Native lessons:
 * - SafeAreaView avoids notches / home indicator
 * - useWindowDimensions() rebuilds layout when rotating / resizing
 * - BackHandler = Android hardware back button
 * - RefreshControl = pull-to-refresh on native ScrollView
 */
import { useEffect, useRef, useState } from 'react';
import { BackHandler, Platform, RefreshControl, ScrollView, StatusBar, StyleSheet, Text, View, useWindowDimensions, type ScrollViewInstance } from 'react-native';
import { CircleCheck } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AccountSettings } from '../components/account/AccountSettings';
import { FinanceEditor } from '../components/finance/FinanceEditor';
import { InvestmentDetails } from '../components/finance/InvestmentDetails';
import { PeriodPicker } from '../components/finance/PeriodPicker';
import { TransactionDetails } from '../components/finance/TransactionDetails';
import { AppHeader } from '../components/layout/AppHeader';
import { BottomTabs } from '../components/layout/BottomTabs';
import { PageHeading } from '../components/layout/PageHeading';
import { ActionLink } from '../components/ui';
import { noFilter } from '../constants/finance';
import { tabs, type Tab } from '../constants/navigation';
import { useFinanceData } from '../hooks/useFinanceData';
import { useKeyboardVisible } from '../hooks/useKeyboardVisible';
import { ActivityPage } from '../pages/ActivityPage';
import { AssistantPage } from '../pages/AssistantPage';
import { OverviewPage } from '../pages/OverviewPage';
import { PlanPage } from '../pages/PlanPage';
import { PortfolioPage } from '../pages/PortfolioPage';
import type { Api } from '../services/api';
import { colors, fill, layout, space } from '../theme';
import type { Account } from '../types/auth';
import type { Editor } from '../types/editor';
import type { ActivityFilter, Holding, Period, Transaction } from '../types/finance';
import { currentPeriod } from '../utils/date';

/** Which modal/sheet is open (only one at a time) */
type Dialog =
  | { kind: 'settings' | 'period' }
  | { kind: 'editor'; editor: Editor }
  | { kind: 'holding'; holding: Holding }
  | { kind: 'transaction'; row: Transaction };

export function FinanceWorkspace({ api, account, exit }: { api: Api | null; account: Account | null; exit: () => Promise<void> }) {
  const [tab, setTab] = useState<Tab>('overview');           // Selected bottom tab
  const [period, setPeriod] = useState(currentPeriod);       // Month filter for all finance pages
  const [dialog, setDialog] = useState<Dialog>();            // Open modal
  const [hidden, setHidden] = useState(false);               // Hide money amounts (eye toggle)
  const [filter, setFilter] = useState<ActivityFilter>(noFilter);
  const [toast, setToast] = useState('');                    // Short success message after save
  const { width } = useWindowDimensions();
  const scroll = useRef<ScrollViewInstance>(null);
  const keyboardVisible = useKeyboardVisible();
  const { data, errors, loading, refresh } = useFinanceData(api, period);
  const current = tabs.find(item => item.key === tab)!;

  // Free vertical space for chat when typing on Ask AI
  const hideTabs = tab === 'assistant' && keyboardVisible;

  // Auto-hide toast after a few seconds
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(''), 3600);
    return () => clearTimeout(timer);
  }, [toast]);

  // Android back button → return to Overview instead of exiting the app
  useEffect(() => {
    if (Platform.OS !== 'android' || tab === 'overview') return;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      setTab('overview');
      return true; // We handled the press
    });
    return () => subscription.remove();
  }, [tab]);

  const close = () => setDialog(undefined);
  const connect = () => { void exit(); }; // Exit session → AuthGate shows sign-in
  const open = (editor: Editor) => api ? setDialog({ kind: 'editor', editor }) : connect();
  const add = () => open({ kind: 'transaction' });
  const openTransaction = (row: Transaction) => setDialog({ kind: 'transaction', row });

  function navigate(next: Tab) {
    scroll.current?.scrollTo({ y: 0, animated: false });
    setTab(next);
  }

  function showActivity(category = '') {
    // Jump to Activity with optional expense category pre-selected
    setFilter({ type: category ? 'expense' : '', category });
    navigate('activity');
  }

  function selectPeriod(next: Period) { setPeriod(next); close(); }

  return (
    // When tabs are visible, bottom safe-area is handled by the tab SafeAreaView below
    <SafeAreaView style={shell.root} edges={hideTabs ? ['top', 'left', 'right', 'bottom'] : ['top', 'left', 'right']}>
      <StatusBar barStyle="dark-content" />
      <AppHeader signedIn={!!account} onSettings={() => setDialog({ kind: 'settings' })} onSignIn={connect} />

      <View style={fill}>
        {/* Always mounted so chat history survives tab switches */}
        <AssistantPage
          active={tab === 'assistant'}
          api={api}
          period={period}
          data={data}
          onConnect={connect}
          onRefresh={refresh}
          keyboardOffset={0}
        />

        {/* Other tabs share one ScrollView */}
        {tab !== 'assistant' && (
          <ScrollView
            ref={scroll}
            style={fill}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
            contentContainerStyle={shell.contentWrap}
            refreshControl={
              api && Platform.OS !== 'web'
                ? <RefreshControl refreshing={loading} onRefresh={refresh} tintColor={colors.primary} colors={[colors.primary]} />
                : undefined
            }
          >
            <View style={shell.content}>
              <PageHeading
                title={current.title}
                caption={current.caption}
                period={period}
                onSelectPeriod={() => setDialog({ kind: 'period' })}
              />

              {tab === 'overview' && (
                <OverviewPage
                  wide={width >= 770}
                  hidden={hidden}
                  onToggle={() => setHidden(value => !value)}
                  onAdd={add}
                  onChat={() => navigate('assistant')}
                  summary={data.summary}
                  categories={data.categories}
                  investments={data.investments}
                  transactions={data.transactions}
                  summaryError={errors.summary}
                  categoryError={errors.categories}
                  investmentError={errors.investments}
                  activityError={errors.transactions}
                  loading={loading}
                  onRefresh={refresh}
                  onActivity={() => showActivity()}
                  onPortfolio={() => navigate('portfolio')}
                  onCategory={showActivity}
                  onOpen={openTransaction}
                />
              )}
              {tab === 'activity' && (
                <ActivityPage
                  api={api}
                  period={period}
                  rows={data.transactions}
                  error={errors.transactions}
                  refresh={refresh}
                  filter={filter}
                  onFilter={setFilter}
                  onOpen={openTransaction}
                  onAdd={add}
                />
              )}
              {tab === 'plan' && (
                <PlanPage open={open} budgets={data.budgets} goals={data.goals} investments={data.investments} errors={errors} refresh={refresh} />
              )}
              {tab === 'portfolio' && (
                <PortfolioPage
                  open={open}
                  investments={data.investments}
                  allocation={data.allocation}
                  errors={errors}
                  refresh={refresh}
                  onHolding={holding => setDialog({ kind: 'holding', holding })}
                />
              )}

              {/* Web has no pull-to-refresh gesture → show a link */}
              {api && Platform.OS === 'web' && (
                <View style={{ alignSelf: 'center' }}>
                  <ActionLink onPress={refresh}>{loading ? 'Refreshing…' : 'Refresh data'}</ActionLink>
                </View>
              )}
            </View>
          </ScrollView>
        )}
      </View>

      {/* Floating success toast after saving a record */}
      {!!toast && (
        <View accessibilityRole="alert" style={[shell.toast, hideTabs && { bottom: space.lg }]}>
          <CircleCheck size={17} color="#CEF1DF" />
          <Text style={shell.toastText}>{toast}</Text>
        </View>
      )}

      {!hideTabs && (
        <SafeAreaView edges={['bottom']} style={shell.tabSafe}>
          <BottomTabs tab={tab} onNavigate={navigate} />
        </SafeAreaView>
      )}

      {/* Modals / bottom sheets */}
      {dialog?.kind === 'settings' && account && <AccountSettings account={account} onClose={close} onExit={exit} />}
      {dialog?.kind === 'period' && <PeriodPicker period={period} onClose={close} onSelect={selectPeriod} />}
      {dialog?.kind === 'editor' && api && (
        <FinanceEditor
          api={api}
          editor={dialog.editor}
          period={period}
          investments={data.investments}
          goals={data.goals}
          onClose={close}
          onSaved={message => { close(); setToast(message); refresh(); }}
        />
      )}
      {dialog?.kind === 'transaction' && (
        <TransactionDetails initial={dialog.row} api={api} onClose={close} onEdit={record => open({ kind: 'transaction', record })} />
      )}
      {dialog?.kind === 'holding' && (
        <InvestmentDetails holding={dialog.holding} api={api} period={period} onClose={close} open={open} />
      )}
    </SafeAreaView>
  );
}

const shell = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  contentWrap: { alignItems: 'center' }, // Centers the max-width page on wide screens
  content: {
    paddingTop: space.xl - 4,
    paddingHorizontal: space.lg - 1,
    paddingBottom: space.xl,
    width: '100%',
    maxWidth: layout.maxPage,
    gap: space.lg,
  },
  tabSafe: { backgroundColor: colors.surface },
  toast: {
    position: 'absolute',
    bottom: 76, // Sit above the tab bar
    alignSelf: 'center',
    backgroundColor: colors.plum,
    paddingHorizontal: 13,
    paddingVertical: 11,
    borderRadius: 13,
    flexDirection: 'row',
    gap: 7,
    alignItems: 'center',
    zIndex: 5,
  },
  toastText: { color: colors.surface, fontSize: 13, fontWeight: '700' },
});
