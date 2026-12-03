/**
 * OverviewCards — building blocks for the Overview tab.
 *
 * Components:
 * - SummaryCard   → big “NET SAVINGS” hero
 * - Metrics       → Income / Expenses / Invested mini cards
 * - Spending      → expense category breakdown bar + list
 * - Savings       → SIP / investment accounts breakdown
 * - AssistantBanner → “Ask FinAgent” shortcut into AI chat
 *
 * Money helpers:
 * - money(rupees)  → format INR from rupee amounts (summary API)
 * - paise(paise)   → format INR from paise amounts (investments API)
 * - hidden=true    → show •••••• instead of real numbers (privacy eye toggle)
 */
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ArrowDownLeft, ArrowRight, ArrowUpRight, ChartPie, Eye, EyeOff, PiggyBank, Sparkles, TrendingUp, Wallet } from 'lucide-react-native';
import { amountStyle, colors, grow, style } from '../../theme';
import type { Category, Holding, Summary } from '../../types/finance';
import { label } from '../../utils/labels';
import { money, paise } from '../../utils/money';
import { ActionLink, BadgeIcon, Empty } from '../ui';

const chartColors = ['#7447BC', '#AF88DA', '#7CBEA5', '#F0B382', '#B8AFE5', '#D4C7DF', '#CE96B0'];

/** Dark hero: net savings + rate / invested / unallocated */
export function SummaryCard({ summary, hidden, onToggle }: { summary?: Summary; hidden: boolean; onToggle: () => void }) {
  const EyeIcon = hidden ? EyeOff : Eye;
  const format = (value: number | undefined) => !hidden ? value === undefined ? '—' : money(value) : '••••••';
  return <View style={design.hero}>
    {/* Decorative circles only — pointerEvents none so they never block taps */}
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <View style={[design.orbit, { width: 198, height: 198, right: -65, top: -79 }]} />
      <View style={[design.orbit, { width: 160, height: 160, right: -46, top: -60 }]} />
      <View style={[design.orbit, { width: 122, height: 122, right: -27, top: -41 }]} />
      <View style={[design.orbit, { width: 84, height: 84, right: -8, top: -22, backgroundColor: '#65459070' }]} />
      <View style={design.dot} />
    </View>
    <View style={style.between}>
      <View style={style.row}><Wallet size={15} color="#DCC9F7" /><Text style={design.heroLabel}>NET SAVINGS</Text></View>
      <Pressable accessibilityRole="button" accessibilityLabel={hidden ? 'Show summary amounts' : 'Hide summary amounts'} onPress={onToggle} style={design.eye}><EyeIcon size={19} color="#F7EFFF" /></Pressable>
    </View>
    {/* adjustsFontSizeToFit shrinks long Indian-format amounts on small phones */}
    <Text adjustsFontSizeToFit numberOfLines={1} style={design.heroAmount}>{format(summary?.netSavings)}</Text>
    <Text style={design.heroSub}>Income minus expenses</Text>
    <View style={design.rule} />
    <View style={style.row}>
      <View style={grow}><Text style={design.heroSub}>Savings rate</Text><Text style={design.heroValue}>{summary?.savingsRate == null ? '—' : hidden ? '••••' : `${summary.savingsRate.toFixed(1)}%`}</Text></View>
      <View style={grow}><Text style={design.heroSub}>Invested</Text><Text adjustsFontSizeToFit numberOfLines={1} style={design.heroValue}>{format(summary?.totalContributions)}</Text></View>
      <View style={grow}><Text style={design.heroSub}>Unallocated</Text><Text adjustsFontSizeToFit numberOfLines={1} style={design.heroValue}>{format(summary?.unallocatedSavings)}</Text></View>
    </View>
  </View>;
}

/** Three compact metric cards under the hero */
export function Metrics({ summary, hidden }: { summary?: Summary; hidden: boolean }) {
  return <View style={[style.row, { alignItems: 'stretch' }]}>
    {([
      { name: 'Income', icon: ArrowDownLeft, value: summary?.totalIncome, bg: colors.mint, tint: colors.green },
      { name: 'Expenses', icon: ArrowUpRight, value: summary?.totalExpenses, bg: colors.peach, tint: colors.red },
      { name: 'Invested', icon: TrendingUp, value: summary?.totalContributions, bg: colors.lavender, tint: colors.primary },
    ]).map(item =>
      <View key={item.name} style={[style.card, grow, { gap: 9, padding: 13 }]}>
        <View style={[style.row, { flexWrap: 'wrap' }]}><BadgeIcon icon={item.icon} bg={item.bg} color={item.tint} size={30} /><Text style={style.caption}>{item.name}</Text></View>
        <Text numberOfLines={1} adjustsFontSizeToFit style={[amountStyle, { fontSize: 21 }]}>{hidden ? '••••••' : item.value === undefined ? '—' : money(item.value)}</Text>
      </View>)}
  </View>;
}

/** Expense categories with a proportional color bar (flex width = amount) */
export function Spending({ categories, onCategory }: { categories: Category[]; onCategory: (category: string) => void }) {
  const [expanded, setExpanded] = useState(false);
  const total = categories.reduce((sum, row) => sum + row.amount, 0);
  if (!total) return <Empty icon={ChartPie} title="No spending this month" detail="Expenses will appear here once recorded." />;
  return <View style={[style.card, { gap: 12 }]}>
    <View style={style.between}>
      <View><Text style={style.caption}>Total spent</Text><Text style={[amountStyle, { fontSize: 24 }]}>{money(total)}</Text></View>
      <BadgeIcon icon={ChartPie} size={36} />
    </View>
    <View style={design.stacked} accessibilityLabel="Breakdown of total spending by category">
      {categories.map((row, index) => <View key={row.category} style={{ flex: row.amount, backgroundColor: chartColors[index % chartColors.length] }} />)}
    </View>
    <View style={{ gap: 10 }}>
      {categories.slice(0, expanded ? undefined : 3).map((row, index) => <Pressable accessibilityRole="button" onPress={() => onCategory(row.category)} key={row.category} style={({ pressed }) => [style.between, { opacity: pressed ? 0.6 : 1, minHeight: 25 }]}>
        <View style={[style.row, grow]}><View style={[design.legendDot, { backgroundColor: chartColors[index % chartColors.length] }]} /><Text style={[style.caption, { color: colors.ink }]}>{label(row.category)}</Text></View>
        <Text style={[amountStyle, { fontSize: 13 }]}>{money(row.amount)}</Text>
        <Text style={[style.caption, { width: 41, textAlign: 'right' }]}>{Math.round(row.amount / total * 100)}%</Text>
      </Pressable>)}
    </View>
    {categories.length > 3 && <ActionLink onPress={() => setExpanded(value => !value)}>{expanded ? 'Show fewer categories' : 'Show all categories'}</ActionLink>}
  </View>;
}

/** Active investment / SIP accounts and how much you’ve put into each */
export function Savings({ investments, hidden, onOpen }: { investments: Holding[]; hidden: boolean; onOpen?: () => void }) {
  const [expanded, setExpanded] = useState(false);
  const active = investments.filter(item => item.status === 'active').sort((a, b) => b.netContributions - a.netContributions);
  const total = active.reduce((sum, item) => sum + item.netContributions, 0);
  if (!active.length) {
    return <Empty icon={PiggyBank} title="No savings yet" detail="Add SIPs or investment accounts to track what you’ve put aside." />;
  }
  return <View style={[style.card, { gap: 12 }]}>
    <View style={style.between}>
      <View style={grow}>
        <Text style={style.caption}>Saved across accounts</Text>
        <Text style={[amountStyle, { fontSize: 24 }]}>{hidden ? '••••••' : paise(total)}</Text>
      </View>
      <BadgeIcon icon={PiggyBank} size={36} bg={colors.lavender} color={colors.primary} />
    </View>
    <View style={design.stacked} accessibilityLabel="Breakdown of savings by account">
      {active.map((item, index) => <View key={item._id} style={{ flex: Math.max(item.netContributions, 1), backgroundColor: chartColors[index % chartColors.length] }} />)}
    </View>
    <View style={{ gap: 10 }}>
      {active.slice(0, expanded ? undefined : 3).map((item, index) => {
        const sip = item.investmentMode === 'sip';
        const recurring = item.recurringAmountInPaise > 0;
        return <View key={item._id} style={[style.between, { minHeight: 28 }]}>
          <View style={[style.row, grow]}>
            <View style={[design.legendDot, { backgroundColor: chartColors[index % chartColors.length] }]} />
            <View style={grow}>
              <Text style={[style.caption, { color: colors.ink }]} numberOfLines={1}>{item.name}</Text>
              <Text style={[style.caption, { fontSize: 11, marginTop: 2 }]}>
                {label(item.type)}{sip ? ' · SIP' : ''}{recurring ? ` · ${hidden ? '••••' : paise(item.recurringAmountInPaise)} ${label(item.frequency).toLowerCase()}` : ''}
              </Text>
            </View>
          </View>
          <Text style={[amountStyle, { fontSize: 13 }]}>{hidden ? '••••' : paise(item.netContributions)}</Text>
        </View>;
      })}
    </View>
    {active.length > 3 && <ActionLink onPress={() => setExpanded(value => !value)}>{expanded ? 'Show fewer accounts' : 'Show all accounts'}</ActionLink>}
    {onOpen && <ActionLink onPress={onOpen}>Open portfolio</ActionLink>}
  </View>;
}

/** Soft green CTA that opens the Ask AI tab */
export function AssistantBanner({ onPress }: { onPress: () => void }) {
  return <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [style.row, design.banner, pressed && { opacity: 0.72 }]}>
    <BadgeIcon icon={Sparkles} bg="#D9EFE5" color={colors.green} size={39} />
    <View style={grow}><Text style={style.h3}>Ask FinAgent</Text><Text style={style.caption}>Explore your spending with AI.</Text></View><ArrowRight size={19} color={colors.green} />
  </Pressable>;
}

const design = StyleSheet.create({
  hero: { backgroundColor: '#342249', borderRadius: 24, padding: 17, overflow: 'hidden', minWidth: 0 },
  orbit: { borderWidth: 1.2, borderColor: '#C8A7EE55', borderRadius: 150, position: 'absolute' },
  dot: { width: 7, height: 7, borderRadius: 8, backgroundColor: '#C7E8D6', position: 'absolute', top: 62, right: 73 },
  heroLabel: { color: '#E7D8F6', fontWeight: '800', fontSize: 10, letterSpacing: 1.65 },
  eye: { width: 37, height: 37, borderRadius: 12, backgroundColor: '#FFFFFF22', alignItems: 'center', justifyContent: 'center' },
  heroAmount: { color: colors.surface, fontSize: 46, fontWeight: '800', letterSpacing: -2, marginTop: 1, marginBottom: 1, fontVariant: ['tabular-nums'] },
  heroSub: { color: '#E0D1EB', fontSize: 12, fontWeight: '500', lineHeight: 17 },
  heroValue: { color: colors.surface, fontSize: 17, fontWeight: '800', marginTop: 2, letterSpacing: -0.3 },
  rule: { height: 1, backgroundColor: '#FFFFFF27', marginVertical: 12 },
  stacked: { flexDirection: 'row', height: 12, borderRadius: 9, overflow: 'hidden', gap: 2 },
  legendDot: { width: 8, height: 8, borderRadius: 5 },
  banner: { padding: 13, borderRadius: 19, borderWidth: 1, borderColor: '#D9ECE2', backgroundColor: '#EAF5EE' },
});
