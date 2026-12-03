import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { AlertCircle, Inbox, type LucideIcon } from 'lucide-react-native';
import { colors, style } from '../../theme';
import { ActionLink } from './Buttons';
import { BadgeIcon } from './Primitives';

export function Empty({ title, detail, icon = Inbox }: { title: string; detail?: string; icon?: LucideIcon }) {
  return <View style={[style.card, ui.empty]}><BadgeIcon icon={icon} /><Text style={style.h3}>{title}</Text>{detail && <Text style={[style.caption, { textAlign: 'center' }]}>{detail}</Text>}</View>;
}

export function Notice({ text, retry }: { text: string; retry?: () => void }) {
  return <View style={[style.row, ui.notice]} accessibilityRole="alert">
    <AlertCircle size={17} color={colors.red} /><Text style={[style.caption, { flex: 1, color: colors.red }]}>{text}</Text>
    {retry && <ActionLink onPress={retry}>Retry</ActionLink>}
  </View>;
}

export function Loading({ label = 'Loading your data' }: { label?: string }) {
  return <View style={[style.row, { paddingVertical: 20, justifyContent: 'center' }]}><ActivityIndicator color={colors.primary} /><Text style={style.caption}>{label}</Text></View>;
}

const ui = StyleSheet.create({
  empty: { alignItems: 'center', paddingVertical: 23, gap: 6 },
  notice: { padding: 12, borderRadius: 13, backgroundColor: colors.peach },
});
