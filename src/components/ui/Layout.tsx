/**
 * Small reusable layout building blocks.
 * Goal: write screens faster without copying the same View styles everywhere.
 *
 * React Native basics used here:
 * - View  = a box (like <div>)
 * - Text  = text (must be inside Text, not raw strings in View on native)
 * - Pressable = tappable area (like a button); style can be a function of { pressed }
 */
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { colors, grow, radius, space, style } from '../../theme';

/** Vertical list of children with consistent gap (default medium spacing) */
export function Stack({ children, gap = space.md, style: extra }: { children: ReactNode; gap?: number; style?: StyleProp<ViewStyle> }) {
  return <View style={[{ gap }, extra]}>{children}</View>;
}

/** White bordered card panel */
export function Panel({ children, style: extra }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[style.card, extra]}>{children}</View>;
}

/** Dark purple “hero” panel (brand moments: sign-in header, portfolio total, etc.) */
export function HeroPanel({ children, style: extra }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[ui.hero, extra]}>{children}</View>;
}

/**
 * One row inside a list (budget, investment account, etc.).
 * If onPress is passed → Pressable (tap opens details / editor).
 * If not → plain View.
 */
export function ListRow({
  children,
  onPress,
  style: extra,
}: {
  children: ReactNode;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}) {
  if (!onPress) return <View style={[style.card, style.row, extra]}>{children}</View>;
  return (
    <Pressable
      accessibilityRole="button" // helps VoiceOver / TalkBack
      onPress={onPress}
      style={({ pressed }) => [style.card, style.row, extra, pressed && { opacity: 0.68 }]}
    >
      {children}
    </Pressable>
  );
}

/** Soft green callout banner (title + optional detail + optional right action) */
export function SoftBanner({ title, detail, action }: { title: string; detail?: string; action?: ReactNode }) {
  return (
    <View style={[style.row, ui.banner]}>
      <View style={grow}>
        <Text style={style.h3}>{title}</Text>
        {!!detail && <Text style={style.caption}>{detail}</Text>}
      </View>
      {action}
    </View>
  );
}

const ui = StyleSheet.create({
  hero: {
    backgroundColor: colors.plum,
    borderRadius: radius.xl,
    padding: space.lg,
    gap: space.sm,
    overflow: 'hidden', // clips decorative children that stick out
  },
  banner: {
    padding: space.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: '#D9ECE2',
    backgroundColor: '#EAF5EE',
  },
});
