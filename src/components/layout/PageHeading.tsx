/**
 * PageHeading — title + caption + month picker button.
 *
 * Example:
 *   Overview
 *   Your monthly finances at a glance          [ December 2026 ▾ ]
 */
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { CalendarDays, ChevronDown } from 'lucide-react-native';
import { colors, grow, style } from '../../theme';
import type { Period } from '../../types/finance';
import { formatMonth } from '../../utils/date';

export function PageHeading({
  title, caption, period, onSelectPeriod,
}: {
  title: string;
  caption: string;
  period: Period;
  onSelectPeriod: () => void; // Opens PeriodPicker sheet
}) {
  const monthLabel = formatMonth(period);
  return (
    <View style={shell.heading}>
      <View style={grow}>
        <Text accessibilityRole="header" style={style.title}>{title}</Text>
        <Text style={style.caption}>{caption}</Text>
      </View>
      <View style={{ gap: 7, alignItems: 'flex-end' }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Select month, ${monthLabel}`}
          onPress={onSelectPeriod}
          style={({ pressed }) => [shell.period, pressed && { opacity: 0.6 }]}
        >
          <CalendarDays size={15} color={colors.primary} />
          <Text style={shell.periodLabel}>{monthLabel}</Text>
          <ChevronDown size={14} color={colors.muted} />
        </Pressable>
      </View>
    </View>
  );
}

const shell = StyleSheet.create({
  heading: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 9 },
  period: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 10,
    gap: 5,
    borderColor: colors.line,
    borderWidth: 1,
    borderRadius: 13,
    backgroundColor: colors.surface,
  },
  periodLabel: { color: colors.ink, fontWeight: '700', fontSize: 12 },
});
