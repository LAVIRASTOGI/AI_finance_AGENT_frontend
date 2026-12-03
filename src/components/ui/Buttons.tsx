import type { ReactNode } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';
import type { LucideIcon } from 'lucide-react-native';
import { colors } from '../../theme';

type ButtonProps = { label: string; onPress: () => void; icon?: LucideIcon; variant?: 'primary' | 'secondary' | 'danger'; busy?: boolean; disabled?: boolean; compact?: boolean };
export function Button({ label, onPress, icon: Icon, variant = 'primary', busy, disabled, compact }: ButtonProps) {
  const backgroundColor = variant === 'primary' ? colors.primary : variant === 'danger' ? colors.peach : colors.lavender;
  const color = variant === 'primary' ? colors.surface : variant === 'danger' ? colors.red : colors.primary;
  return <Pressable accessibilityRole="button" disabled={busy || disabled} onPress={onPress} style={({ pressed }) => [
    ui.button, { backgroundColor, minHeight: compact ? 42 : 48, opacity: pressed || disabled ? 0.68 : 1 },
  ]}>
    {busy ? <ActivityIndicator color={color} /> : Icon ? <Icon size={17} color={color} strokeWidth={2.35} /> : null}
    {!busy ? <Text style={{ color, fontSize: compact ? 13 : 14, fontWeight: '800', flexShrink: 1 }}>{label}</Text> : null}
  </Pressable>;
}

export function IconButton({ icon: Icon, label, onPress, disabled }: { icon: LucideIcon; label: string; onPress: () => void; disabled?: boolean }) {
  return <Pressable accessibilityRole="button" accessibilityLabel={label} disabled={disabled} onPress={onPress} style={({ pressed }) => [ui.iconButton, { opacity: pressed || disabled ? 0.5 : 1 }]}>
    <Icon color={colors.primary} size={19} />
  </Pressable>;
}

export function ActionLink({ children, onPress }: { children: ReactNode; onPress: () => void }) {
  return <Pressable accessibilityRole="button" onPress={onPress} hitSlop={8} style={({ pressed }) => ({ opacity: pressed ? 0.55 : 1, flexShrink: 0 })}>
    <Text style={ui.link}>{children}</Text>
  </Pressable>;
}

const ui = StyleSheet.create({
  button: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', borderRadius: 14, paddingHorizontal: 14, paddingVertical: 10, gap: 7 },
  iconButton: { width: 44, height: 44, borderRadius: 14, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, justifyContent: 'center', alignItems: 'center' },
  link: { color: colors.primary, fontSize: 13, fontWeight: '800' },
});
