/**
 * KeyboardScreen — reusable layout for forms / chat.
 *
 * Structure:
 *   ┌─────────────────────┐
 *   │ children (scroll)   │  ← flex: 1, can scroll
 *   ├─────────────────────┤
 *   │ footer (composer)   │  ← stays at the bottom
 *   └─────────────────────┘
 *
 * React Native lesson — KeyboardAvoidingView:
 * - On iOS we add bottom padding when the keyboard opens so the footer stays visible.
 * - On Android we usually rely on app.json → softwareKeyboardLayoutMode: "resize"
 *   (the window shrinks). Using BOTH padding + resize can push content the wrong way.
 */
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { fill } from '../../theme';

type Props = {
  children: ReactNode;              // Main content (often a ScrollView)
  footer?: ReactNode;               // Sticky bottom area (chat box / buttons)
  style?: StyleProp<ViewStyle>;
  offset?: number;                  // Extra iOS offset if a header sits above this screen
};

export function KeyboardScreen({ children, footer, style, offset = 0 }: Props) {
  return (
    <KeyboardAvoidingView
      style={[fill, style]}
      // "padding" = push content up with padding (iOS). Android: leave undefined.
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? offset : 0}
    >
      {/* fill = take all remaining height above the footer */}
      <View style={fill}>{children}</View>
      {footer}
    </KeyboardAvoidingView>
  );
}

/** Shared footer look for chat composer / sticky action bars */
export const keyboardScreen = StyleSheet.create({
  footer: {
    borderTopWidth: 1,
    borderTopColor: '#EAE4F1',
    backgroundColor: '#F7F5FA',
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: Platform.OS === 'ios' ? 8 : 10,
    gap: 8,
  },
});
