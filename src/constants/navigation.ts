/**
 * Bottom tab definitions.
 * - key      → internal id used in state (Tab type)
 * - label    → short text under the icon in the tab bar
 * - title    → big page heading (Ask AI leaves this empty — it has its own welcome UI)
 * - caption  → subtitle under the page heading
 */
import { ArrowDownUp, ChartNoAxesCombined, LayoutGrid, Sparkles, Target } from 'lucide-react-native';

export const tabs = [
  { key: 'overview', label: 'Overview', icon: LayoutGrid, title: 'Overview', caption: 'Your monthly finances at a glance' },
  { key: 'activity', label: 'Activity', icon: ArrowDownUp, title: 'Activity', caption: 'Income and expenses' },
  { key: 'assistant', label: 'Ask AI', icon: Sparkles, title: '', caption: '' },
  { key: 'plan', label: 'Plan', icon: Target, title: 'Plan', caption: 'Budgets and savings goals' },
  { key: 'portfolio', label: 'Portfolio', icon: ChartNoAxesCombined, title: 'Portfolio', caption: 'Investments and contributions' },
] as const;

/** Union of tab keys: 'overview' | 'activity' | 'assistant' | 'plan' | 'portfolio' */
export type Tab = typeof tabs[number]['key'];
