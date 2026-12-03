/**
 * Sheet — modal bottom panel used for settings, editors, details.
 *
 * React Native: never put raw text (like ".") directly under View/ScrollView —
 * wrap strings in <Text>, or RN Web throws "Unexpected text node".
 */
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { X } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, style } from '../../theme';
import { IconButton } from './Buttons';

export function Sheet({
  title, children, onClose, busy, footer,
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
  busy?: boolean;
  footer?: ReactNode;
}) {
  const insets = useSafeAreaInsets();
  return (
    <Modal transparent visible animationType="fade" onRequestClose={busy ? undefined : onClose}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={ui.overlay}>
        <Pressable accessibilityLabel="Close dialog" disabled={busy} onPress={onClose} style={StyleSheet.absoluteFill} />
        <View accessibilityViewIsModal style={[ui.sheet, { paddingBottom: Math.max(insets.bottom, 19) }]}>
          <View style={[style.between, { paddingHorizontal: 20, paddingBottom: 8 }]}>
            <Text accessibilityRole="header" style={[style.h2, { flex: 1 }]}>{title}</Text>
            <IconButton icon={X} label="Close" onPress={onClose} disabled={busy} />
          </View>
          <ScrollView
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
            contentContainerStyle={ui.sheetContent}
          >
            {/* Single wrapper avoids stray text nodes between multiple sheet children */}
            <View style={ui.body}>{children}</View>
          </ScrollView>
          {footer ? <View style={ui.sheetFooter}>{footer}</View> : null}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const ui = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: '#21152A80', justifyContent: 'flex-end', alignItems: 'center' },
  sheet: {
    width: '100%',
    maxWidth: 570,
    maxHeight: '93%',
    backgroundColor: colors.surface,
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    paddingTop: 12,
  },
  sheetContent: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 20 },
  body: { gap: 17 },
  sheetFooter: { paddingTop: 10, paddingHorizontal: 20, borderTopWidth: 1, borderTopColor: colors.line },
});
