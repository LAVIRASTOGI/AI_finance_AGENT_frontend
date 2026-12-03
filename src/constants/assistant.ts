import { ListChecks, MessageCircle, Sparkles } from 'lucide-react-native';

export const prompts = [
  { title: 'Summarize my month', icon: ListChecks, prompt: (month: string) => `Summarize my finances for ${month}.` },
  { title: 'Where did I spend the most?', icon: MessageCircle, prompt: (month: string) => `Which expense categories had the highest spending in ${month}?` },
  { title: 'How are my goals doing?', icon: Sparkles, prompt: () => 'Show my savings goals and their progress.' },
];
