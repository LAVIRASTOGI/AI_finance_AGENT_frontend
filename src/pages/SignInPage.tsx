/**
 * SignInPage — login / register form.
 *
 * Important UI text:
 * - "Welcome to FinAgent" / "Create your account" → mode headline
 * - "Backend API address" → where the mobile app should call your API
 * - "On Expo Go use your PC Wi‑Fi IP…" → phones cannot use localhost
 * - "Explore demo" → skip login and browse sample data
 *
 * React Native lessons:
 * - Controlled inputs: value + onChangeText (state is the source of truth)
 * - secureTextEntry hides password characters
 * - KeyboardScreen keeps fields visible when the keyboard opens
 * - pending ref blocks double-taps while the request is in flight
 */
import { useEffect, useRef, useState } from 'react';
import { Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ArrowRight, Settings, Wallet } from 'lucide-react-native';
import { KeyboardScreen } from '../components/layout/KeyboardScreen';
import { ActionLink, BadgeIcon, Button, Field, HeroPanel, IconButton, Notice, Stack } from '../components/ui';
import { colors, layout, space, style } from '../theme';
import type { Credentials } from '../types/auth';
import { errorMessage } from '../utils/errors';

export function SignInPage({
  server, message, onAuthenticate, onPreview,
}: {
  server: string;                                              // Default / restored API URL
  message: string;                                             // Session message (e.g. expired)
  onAuthenticate: (credentials: Credentials) => Promise<void>; // Login or register
  onPreview: () => void;                                       // Enter demo mode
}) {
  const [register, setRegister] = useState(false);             // false=login, true=sign-up
  // On phones, show API URL by default (most common Expo Go setup issue)
  const [showServer, setShowServer] = useState(Platform.OS !== 'web');
  const [url, setUrl] = useState(server);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('1993lavirastogi@gmail.com');
  const [password, setPassword] = useState('LaviLavi1993@');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const pending = useRef(false);

  // If AuthGate restores a saved server URL, sync the field
  useEffect(() => { setUrl(server); }, [server]);

  async function submit() {
    if (pending.current) return;
    pending.current = true;
    setBusy(true);
    setError('');
    try {
      // name present → register; otherwise login
      await onAuthenticate({ server: url, email, password, ...(register ? { name } : {}) });
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setPassword(''); // Clear password from memory/UI after attempt
      setBusy(false);
      pending.current = false;
    }
  }

  return (
    <KeyboardScreen>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentContainerStyle={auth.content}
      >
        <View style={auth.panel}>
          {/* Brand hero */}
          <HeroPanel>
            <View style={style.between}>
              <View style={style.row}>
                <BadgeIcon icon={Wallet} bg="#634384" color="#F7EEFF" size={41} />
                <Text style={auth.brand}>FinAgent</Text>
              </View>
              {/* Gear toggles advanced API URL field */}
              <IconButton
                icon={Settings}
                label="Backend settings"
                disabled={busy}
                onPress={() => setShowServer(value => !value)}
              />
            </View>
            <Text style={auth.headline}>{register ? 'Create your account' : 'Welcome to FinAgent'}</Text>
            <Text style={auth.subhead}>Track your money and ask AI about your finances.</Text>
          </HeroPanel>

          {/* Form card */}
          <Stack gap={space.lg} style={[style.card, auth.form]}>

            {register && (
              <Field label="Name" autoComplete="name" value={name} onChangeText={setName} maxLength={100} editable={!busy} />
            )}

            <Field
              label="Email"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="email"
              keyboardType="email-address"
              maxLength={254}
              editable={!busy}
            />

            <Field
              label="Password"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoComplete={register ? 'new-password' : 'current-password'}
              placeholder={register ? 'At least 12 characters' : undefined}
              editable={!busy}
              // Keyboard "done/go" submits when fields are valid
              onSubmitEditing={() => { if (password && email && (!register || name.trim())) void submit(); }}
            />

            {!!(error || message) && <Notice text={error || message} />}

            <Button
              label={register ? 'Create account' : 'Sign in'}
              icon={ArrowRight}
              busy={busy}
              disabled={!email.trim() || !password || (register && !name.trim())}
              onPress={() => void submit()}
            />

            {!busy && (
              <View style={style.between}>
                <ActionLink onPress={() => { setRegister(value => !value); setError(''); setPassword(''); }}>
                  {register ? 'Sign in instead' : 'Create an account'}
                </ActionLink>
                <ActionLink onPress={onPreview}>Explore demo</ActionLink>
              </View>
            )}
          </Stack>
        </View>
      </ScrollView>
    </KeyboardScreen>
  );
}

const auth = StyleSheet.create({
  content: { flexGrow: 1, justifyContent: 'center', alignItems: 'center', padding: space.lg },
  panel: { width: '100%', maxWidth: layout.maxForm, gap: space.md },
  form: { gap: space.lg },
  brand: { color: '#F4E8FD', fontSize: 21, fontWeight: '800' },
  headline: { color: colors.surface, fontSize: 29, fontWeight: '800', letterSpacing: -0.7 },
  subhead: { color: '#E4D6F1', fontSize: 14, lineHeight: 21 },
});
