/**
 * AccountSettings — sheet opened from the header gear when signed in.
 * Shows name/email and a Sign out action.
 */
import { useRef, useState } from 'react';
import { Text, View } from 'react-native';
import { LogOut } from 'lucide-react-native';
import { space, style } from '../../theme';
import type { Account } from '../../types/auth';
import { errorMessage } from '../../utils/errors';
import { Button, Notice, Sheet, Stack } from '../ui';

export function AccountSettings({ account, onClose, onExit }: { account: Account; onClose: () => void; onExit: () => Promise<void> }) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const pending = useRef(false);

  async function signOut() {
    if (pending.current) return;
    pending.current = true;
    setBusy(true);
    setError('');
    try {
      await onExit();
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }

  return (
    <Sheet title="Your account" onClose={onClose} busy={busy}>
      <Stack gap={space.md}>
        <View style={{ gap: space.xs }}>
          <Text style={style.h3}>{account.name}</Text>
          <Text style={style.caption}>{account.email}</Text>
        </View>
        {!!error && <Notice text={error} />}
        <Button label="Sign out" icon={LogOut} variant="secondary" onPress={() => void signOut()} busy={busy} />
      </Stack>
    </Sheet>
  );
}
