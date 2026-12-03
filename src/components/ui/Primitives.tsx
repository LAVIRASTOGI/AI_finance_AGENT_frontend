import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { LucideIcon } from 'lucide-react-native';
import { colors, style } from '../../theme';

export function BadgeIcon({ icon: Icon, bg = colors.lavender, color = colors.primary, size = 42 }: { icon: LucideIcon; bg?: string; color?: string; size?: number }) {
  return <View style={{ backgroundColor: bg, height: size, width: size, borderRadius: size * 0.34, justifyContent: 'center', alignItems: 'center' }}>
    <Icon size={Math.round(size * 0.46)} color={color} strokeWidth={2} />
  </View>;
}

export function Section({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return <View style={{ gap: 11 }}><View style={style.between}><Text accessibilityRole="header" style={[style.h2, { flexShrink: 1 }]}>{title}</Text>{action}</View>{children}</View>;
}

export function Progress({ value, tint = colors.primary, label }: { value: number; tint?: string; label: string }) {
  const percent = Math.max(0, Math.min(100, value));
  return <View accessibilityRole="progressbar" accessibilityLabel={label} accessibilityValue={{ min: 0, max: 100, now: Math.round(percent), text: `${Math.round(value)}%` }} style={ui.track}>
    <View style={{ width: `${percent}%`, backgroundColor: tint, borderRadius: 6, flex: 1 }} />
  </View>;
}

export function Pill({ children, bg = colors.lavender, color = colors.primary }: { children: ReactNode; bg?: string; color?: string }) {
  return <View style={{ borderRadius: 12, paddingHorizontal: 8, paddingVertical: 4, backgroundColor: bg, alignSelf: 'flex-start' }}>
    <Text style={{ color, fontSize: 11, fontWeight: '800' }}>{children}</Text>
  </View>;
}

const ui = StyleSheet.create({
  track: { height: 7, borderRadius: 6, backgroundColor: colors.lavender, overflow: 'hidden' },
});
