/**
 * AuthGate — decides what the user sees first.
 *
 * screen states from useAuthSession:
 * - opening  → splash/loading ("Opening FinAgent")
 * - auth     → SignInPage
 * - preview  → demo FinanceWorkspace (api=null)
 * - account  → signed-in FinanceWorkspace (api ready)
 *
 * children is a render-prop: we pass { api, account, exit } into FinanceWorkspace.
 */
import type { ReactNode } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Loading } from '../components/ui';
import { useAuthSession } from '../hooks/useAuthSession';
import { SignInPage } from '../pages/SignInPage';
import type { Api } from '../services/api';
import { colors } from '../theme';
import type { Account } from '../types/auth';

export function AuthGate({
  children,
}: {
  children: (props: { api: Api | null; account: Account | null; exit: () => Promise<void> }) => ReactNode;
}) {
  const { screen, url, message, api, account, authenticate, exit, showPreview } = useAuthSession();

  // Logged in OR exploring demo → render the main app
  if (screen === 'account' || screen === 'preview') return children({ api, account, exit });

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg, justifyContent: 'center' }}>
      {screen === 'opening'
        ? <Loading label="Opening FinAgent" />
        : <SignInPage server={url} message={message} onAuthenticate={authenticate} onPreview={showPreview} />}
    </SafeAreaView>
  );
}
