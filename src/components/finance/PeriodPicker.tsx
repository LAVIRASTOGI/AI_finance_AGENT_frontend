import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import { colors, style } from '../../theme';
import type { Period } from '../../types/finance';
import { currentPeriod } from '../../utils/date';
import { Button, IconButton, Sheet } from '../ui';

export function PeriodPicker({ period, onClose, onSelect }: { period: Period; onClose: () => void; onSelect: (period: Period) => void }) {
  const [year, setYear] = useState(period.year);
  return <Sheet title="Select a month" onClose={onClose}>
    <View style={style.between}><IconButton icon={ChevronLeft} label="Previous year" disabled={year <= 1900} onPress={() => setYear(value => value - 1)} /><Text style={style.h2}>{year}</Text><IconButton icon={ChevronRight} label="Next year" disabled={year >= 9998} onPress={() => setYear(value => value + 1)} /></View>
    <View style={shell.months}>{Array.from({ length: 12 }, (_, index) => {
      const month = index + 1;
      const selected = month === period.month && year === period.year;
      return <Pressable accessibilityRole="button" accessibilityState={{ selected }} key={month} onPress={() => onSelect({ month, year })} style={[shell.monthItem, selected && { backgroundColor: colors.primary }]}>
        <Text style={[style.h3, selected && { color: colors.surface }]}>{new Intl.DateTimeFormat('en-IN', { month: 'short', timeZone: 'UTC' }).format(new Date(Date.UTC(year, index, 1)))}</Text>
      </Pressable>;
    })}</View>
    <Button label="Go to current month" variant="secondary" onPress={() => onSelect(currentPeriod())} />
  </Sheet>;
}

const shell = StyleSheet.create({
  months: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' },
  monthItem: { backgroundColor: colors.bg, borderRadius: 12, minHeight: 45, alignItems: 'center', justifyContent: 'center', width: '29%' },
});
