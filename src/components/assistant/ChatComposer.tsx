/**
 * ChatComposer — bottom input bar for Ask AI.
 *
 * UI text meanings:
 * - "Record changes allowed" / "Read-only" → whether AI can write finance records
 * - "Listening… keep holding the mic" → hold-to-speak is active
 * - "Message FinAgent…" → placeholder in the text box
 * - "Sign in to ask…" → shown when user is in demo mode (no API session)
 *
 * React Native lessons:
 * - TextInput is controlled: value={draft} + onChangeText={...}
 * - multiline allows Enter/new lines; maxHeight stops it growing forever
 * - Pressable onPressIn / onPressOut = press-and-hold for the mic
 * - Switch is the iOS/Android toggle control
 */
import { Pressable, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { ArrowUp, LockKeyhole, Mic } from 'lucide-react-native';
import { colors, grow, radius, space, style } from '../../theme';
import { ActionLink } from '../ui';
import { keyboardScreen } from '../layout/KeyboardScreen';

type Props = {
  draft: string;                 // Current typed / dictated message
  busy: boolean;                 // True while waiting for AI reply
  allowWrites: boolean;          // AI may create/update records
  listening: boolean;            // Mic is currently capturing speech
  voiceSupported: boolean;       // Browser/device supports speech recognition
  voiceError?: string;           // Mic/permission/network style error
  signedIn: boolean;             // Has a real API session
  onChangeDraft: (value: string) => void;
  onAllowWrites: (value: boolean) => void;
  onSend: () => void;
  onVoiceStart: () => void;      // Finger down on mic
  onVoiceEnd: () => void;        // Finger up → stop listening
  onSignIn: () => void;
};

export function ChatComposer({
  draft, busy, allowWrites, listening, voiceSupported, voiceError, signedIn,
  onChangeDraft, onAllowWrites, onSend, onVoiceStart, onVoiceEnd, onSignIn,
}: Props) {
  // Demo / signed-out: no chat box, just prompt to sign in
  if (!signedIn) {
    return (
      <View style={[keyboardScreen.footer, style.between]}>
        <Text style={[style.caption, grow]}>Sign in to ask about your finances.</Text>
        <ActionLink onPress={onSignIn}>Sign in</ActionLink>
      </View>
    );
  }

  return (
    <View style={keyboardScreen.footer}>
      {/* Permission row: can FinAgent change data, or only answer questions? */}
      <View style={style.between}>
        <View style={[style.row, grow]}>
          <LockKeyhole size={14} color={colors.primary} />
          <Text style={[style.caption, grow]}>
            {allowWrites ? 'Record changes allowed' : 'Read-only'}
          </Text>
        </View>
        <Switch
          accessibilityLabel="Allow record changes"
          value={allowWrites}
          disabled={busy}
          onValueChange={onAllowWrites}
          trackColor={{ true: '#C7ADE9' }}
          thumbColor={allowWrites ? colors.primary : colors.surface}
        />
      </View>

      {/* Live status while holding the mic, or an error if speech failed */}
      {(listening || !!voiceError) && (
        <Text style={[style.caption, voiceError ? ui.voiceError : ui.voiceHint]}>
          {voiceError || 'Listening… keep holding the mic'}
        </Text>
      )}

      {/* Message box + mic (hold) + send */}
      <View style={style.row}>
        <TextInput
          accessibilityLabel="Message FinAgent"
          style={ui.input}
          value={draft}
          onChangeText={onChangeDraft}
          editable={!busy}
          placeholder={listening ? 'Listening…' : 'Message FinAgent…'}
          placeholderTextColor={colors.muted}
          multiline
          maxLength={4000}
        />

        {/* Hold to speak (press in = start, press out = stop) */}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Hold to speak"
          accessibilityHint="Press and hold to dictate your message"
          disabled={busy}
          onPressIn={onVoiceStart}
          onPressOut={onVoiceEnd}
          style={[ui.mic, listening && ui.micActive, busy && { opacity: 0.5 }]}
        >
          <Mic color={listening ? colors.surface : voiceSupported ? colors.primary : colors.muted} size={20} />
        </Pressable>

        {/* Send current draft to the AI */}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Send message"
          disabled={!draft.trim() || busy}
          onPress={onSend}
          style={[ui.send, (!draft.trim() || busy) && { opacity: 0.5 }]}
        >
          <ArrowUp color={colors.surface} size={22} />
        </Pressable>
      </View>
    </View>
  );
}

const ui = StyleSheet.create({
  input: {
    flex: 1,                 // Text box grows; buttons stay fixed width
    color: colors.ink,
    fontSize: 15,
    minHeight: 44,
    maxHeight: 110,          // Cap growth when typing many lines
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.md,
  },
  mic: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: colors.lavender,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.line,
  },
  micActive: { backgroundColor: colors.red, borderColor: colors.red }, // Visual “recording” state
  send: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  voiceHint: { color: colors.primary, fontWeight: '600' },
  voiceError: { color: colors.red, fontWeight: '600' },
});
