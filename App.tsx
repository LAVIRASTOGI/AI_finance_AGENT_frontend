import { SafeAreaProvider, initialWindowMetrics } from 'react-native-safe-area-context';
import { AuthGate } from './src/navigation/AuthGate';
import { FinanceWorkspace } from './src/navigation/FinanceWorkspace';

export default function App() {
  return <SafeAreaProvider initialMetrics={initialWindowMetrics}>
    <AuthGate>{props => <FinanceWorkspace key={props.account?.id ?? 'preview'} {...props} />}</AuthGate>
  </SafeAreaProvider>;
}
