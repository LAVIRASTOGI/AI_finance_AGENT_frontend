import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Wallet } from 'lucide-react-native';
import { categoryIcon } from '../../constants/categoryIcons';
import { amountStyle, colors, grow, style } from '../../theme';
import type { Transaction } from '../../types/finance';
import { formatDay } from '../../utils/date';
import { label } from '../../utils/labels';
import { paise } from '../../utils/money';
import { BadgeIcon, Empty } from '../ui';

export function TransactionList({ rows, onOpen, emptyTitle = 'No transactions this month' }: { rows: Transaction[]; onOpen: (row: Transaction) => void; emptyTitle?: string }) {
  if (!rows.length) return <Empty icon={Wallet} title={emptyTitle} />;
  return <View style={design.list}>{rows.map((row, index) => {
    const isIncome = row.type === 'income';
    const Icon = categoryIcon[row.category] ?? categoryIcon[row.type] ?? Wallet;
    return <Pressable key={row._id} accessibilityRole="button" onPress={() => onOpen(row)} style={({ pressed }) => [style.row, design.listRow, index > 0 && { borderTopWidth: 1, borderTopColor: colors.line }, pressed && { backgroundColor: colors.bg }]}>
      <BadgeIcon icon={Icon} bg={isIncome ? colors.mint : colors.lavender} color={isIncome ? colors.green : colors.primary} size={39} />
      <View style={grow}><Text numberOfLines={1} style={style.h3}>{row.description}</Text><Text numberOfLines={1} style={style.caption}>{label(row.category)} · {formatDay(row.date)}</Text></View>
      <Text style={[amountStyle, { color: isIncome ? colors.green : colors.ink, flexShrink: 1, textAlign: 'right' }]}>{isIncome ? '+' : '−'}{paise(row.amountInPaise)}</Text>
    </Pressable>;
  })}</View>;
}

const design = StyleSheet.create({
  list: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, borderRadius: 22, overflow: 'hidden' },
  listRow: { minHeight: 65, paddingHorizontal: 13, paddingVertical: 9 },
});
