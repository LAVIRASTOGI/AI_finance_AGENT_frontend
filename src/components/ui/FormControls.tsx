import { Pressable, StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';
import { colors, style } from '../../theme';

export function Field({ label, ...props }: TextInputProps & { label: string }) {
  return <View style={{ gap: 7 }}><Text style={style.h3}>{label}</Text>
    <TextInput accessibilityLabel={label} placeholderTextColor={colors.subtle} {...props} style={[ui.input, props.multiline && { minHeight: 86, paddingTop: 12, textAlignVertical: 'top' }, props.style]} />
  </View>;
}

export function Chips({ items, selected, onSelect }: { items: { label: string; value: string }[]; selected: string; onSelect: (value: string) => void }) {
  return <View style={ui.chips}>{items.map(item => {
    const active = item.value === selected;
    return <Pressable key={item.value} accessibilityRole="button" accessibilityState={{ selected: active }} onPress={() => onSelect(item.value)} style={({ pressed }) => [ui.chip, active && ui.chipActive, pressed && { opacity: 0.68 }]}>
      <Text style={[ui.chipText, active && { color: colors.primary }]}>{item.label}</Text>
    </Pressable>;
  })}</View>;
}

const ui = StyleSheet.create({
  input: { minHeight: 48, borderColor: colors.line, borderWidth: 1, backgroundColor: colors.bg, borderRadius: 13, paddingHorizontal: 13, color: colors.ink, fontSize: 15 },
  chips: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 7 },
  chip: { minHeight: 36, borderRadius: 18, justifyContent: 'center', paddingHorizontal: 12, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface },
  chipActive: { backgroundColor: colors.lavender, borderColor: '#D4BDEB' },
  chipText: { color: colors.muted, fontSize: 13, fontWeight: '700' },
});
