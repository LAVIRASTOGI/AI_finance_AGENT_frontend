/**
 * AppHeader — top bar on every finance screen.
 *
 * Text shown:
 * - "FinAgent." brand
 * - "Sample data" pill when browsing demo without login
 * - "Sign in" link (demo) or Settings gear (signed in)
 */
import { StyleSheet, Text, View } from 'react-native';
import { Settings, Wallet } from 'lucide-react-native';
import { colors, style } from '../../theme';
import { ActionLink, IconButton, Pill } from '../ui';

export function AppHeader({ signedIn, onSettings, onSignIn }: { signedIn: boolean; onSettings: () => void; onSignIn: () => void }) {
  return (
    <View style={shell.headerBorder}>
      <View style={shell.header}>
        <View style={style.row}>
          <View style={shell.logo}>
            <Wallet color="#F6ECFF" size={20} strokeWidth={2.35} />
          </View>
          {/* Keep the dot inside Text — raw "." as a View child crashes RN Web */}
          <Text style={shell.brand}>
            FinAgent
            <Text style={shell.brandDot}>.</Text>
          </Text>
        </View>
        <View style={style.row}>
          {signedIn ? (
            <IconButton label="Account settings" icon={Settings} onPress={onSettings} />
          ) : (
            <>
              <Pill>Sample data</Pill>
              <ActionLink onPress={onSignIn}>Sign in</ActionLink>
            </>
          )}
        </View>
      </View>
    </View>
  );
}

const shell = StyleSheet.create({
  headerBorder: { borderBottomWidth: 1, borderColor: colors.line, backgroundColor: colors.bg },
  header: {
    paddingHorizontal: 18,
    minHeight: 64,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 9,
    width: '100%',
    maxWidth: 1010,
    alignSelf: 'center',
  },
  logo: { width: 39, height: 39, borderRadius: 13, backgroundColor: colors.plum, alignItems: 'center', justifyContent: 'center' },
  brand: { color: colors.ink, fontWeight: '800', fontSize: 23, letterSpacing: -0.85 },
  brandDot: { color: colors.primary, fontWeight: '800', fontSize: 23, letterSpacing: -0.85 },
});
