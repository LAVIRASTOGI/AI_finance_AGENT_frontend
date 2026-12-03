/**
 * Custom hook: tells us if the on-screen keyboard is open.
 *
 * React Native lesson:
 * - Phones have a soft keyboard that covers the bottom of the screen.
 * - We listen to Keyboard events and store true/false in state.
 * - Web has no native soft keyboard events here, so we skip listeners.
 *
 * Used by FinanceWorkspace to hide bottom tabs while typing in Ask AI.
 */
import { useEffect, useState } from 'react';
import { Keyboard, Platform } from 'react-native';

export function useKeyboardVisible() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // No soft keyboard API on web for this use-case
    if (Platform.OS === 'web') return;

    // iOS: "will" events fire a bit earlier (smoother UI)
    // Android: "did" events fire after the keyboard is actually shown/hidden
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

    const show = Keyboard.addListener(showEvent, () => setVisible(true));
    const hide = Keyboard.addListener(hideEvent, () => setVisible(false));

    // Cleanup: always remove listeners when the component unmounts
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

  return visible;
}
