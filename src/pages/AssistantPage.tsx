/**
 * AssistantPage — "Ask AI" tab.
 *
 * Flow:
 * 1. User sees welcome text + example prompt chips
 * 2. User types or holds mic → draft text
 * 3. Send → message bubbles (user + FinAgent)
 * 4. If allowWrites is on, backend may change records → we refresh finance data
 *
 * React Native lessons:
 * - We keep this screen mounted even when another tab is active (hidden with opacity),
 *   so chat history is not wiped when switching tabs.
 * - ScrollView scrolls the message list; KeyboardScreen keeps the composer above keyboard.
 * - keyboardShouldPersistTaps="handled" lets you tap Send without dismissing keyboard first.
 */
import { useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, type ScrollViewInstance } from 'react-native';
import { ChevronRight, Sparkles } from 'lucide-react-native';
import { ChatComposer } from '../components/assistant/ChatComposer';
import { MessageBubble } from '../components/assistant/MessageBubble';
import { KeyboardScreen } from '../components/layout/KeyboardScreen';
import { BadgeIcon, Loading } from '../components/ui';
import { prompts } from '../constants/assistant';
import { useVoiceInput } from '../hooks/useVoiceInput';
import type { Api } from '../services/api';
import { demoReply } from '../services/demoService';
import { colors, fill, grow, layout, radius, space, style } from '../theme';
import type { ChatMessage } from '../types/chat';
import type { FinanceData, Period } from '../types/finance';
import { formatMonth } from '../utils/date';
import { errorMessage } from '../utils/errors';

export function AssistantPage({
  api, period, data, onConnect, onRefresh, active, keyboardOffset = 0,
}: {
  api: Api | null;                 // null = demo mode (sample answers only)
  period: Period;                  // Selected month/year for finance context
  data: Partial<FinanceData>;      // Current summary/transactions for demo replies
  onConnect: () => void;           // Go to sign-in
  onRefresh: () => void;           // Reload finance data after AI writes
  active: boolean;                 // Is the Ask AI tab currently visible?
  keyboardOffset?: number;         // Extra iOS KeyboardAvoidingView offset
}) {
  const [messages, setMessages] = useState<ChatMessage[]>([]); // Chat history
  const [draft, setDraft] = useState('');                      // Composer text
  const [allowWrites, setAllowWrites] = useState(true);        // AI write permission
  const [busy, setBusy] = useState(false);                     // Waiting for reply
  const sending = useRef(false);       // Guard against double-send
  const nextId = useRef(0);            // Simple local message ids
  const list = useRef<ScrollViewInstance>(null);
  const voiceBase = useRef('');        // Text already in the box before dictation

  // Voice → append transcript into the draft field
  const voice = useVoiceInput(text => {
    const prefix = voiceBase.current.trim();
    setDraft(prefix ? `${prefix} ${text}` : text);
  });

  const add = (message: Omit<ChatMessage, 'id'>) => {
    const id = ++nextId.current;
    setMessages(previous => [...previous, { ...message, id }]);
  };

  async function send(text: string, sampleIndex?: number) {
    const body = text.trim();
    if (!body || sending.current) return;
    if (voice.listening) voice.stop();

    // Demo mode: only sample prompt chips work without signing in
    if (!api) {
      if (sampleIndex === undefined) { onConnect(); return; }
      add({ role: 'user', body });
      add({ role: 'agent', body: demoReply(sampleIndex, period, data) });
      return;
    }

    const writes = allowWrites;
    sending.current = true;
    setDraft('');
    voiceBase.current = '';
    add({ role: 'user', body, writes });
    setBusy(true);
    try {
      const result = await api.chat(body, writes);
      add({ role: 'agent', body: result.reply, tools: result.toolsUsed });
    } catch (cause) {
      add({ role: 'agent', body: errorMessage(cause), error: true });
    } finally {
      if (writes) onRefresh();
      sending.current = false;
      setBusy(false);
    }
  }

  return (
    // When inactive: hide visually but keep mounted (chat state stays alive)
    <View style={[fill, chat.shell, !active && chat.hidden]} pointerEvents={active ? 'auto' : 'none'}>
      <KeyboardScreen
        offset={keyboardOffset}
        footer={
          <ChatComposer
            draft={draft}
            busy={busy}
            allowWrites={allowWrites}
            listening={voice.listening}
            voiceSupported={voice.supported}
            voiceError={voice.error}
            signedIn={!!api}
            onChangeDraft={value => { voiceBase.current = value; setDraft(value); voice.clearError(); }}
            onAllowWrites={setAllowWrites}
            onSend={() => void send(draft)}
            onVoiceStart={() => { if (busy) return; voiceBase.current = draft.trim(); voice.start(); }}
            onVoiceEnd={() => voice.stop()}
            onSignIn={onConnect}
          />
        }
      >
        <ScrollView
          ref={list}
          style={fill}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="interactive" // Drag to dismiss keyboard (iOS-friendly)
          // Auto-scroll to newest message when content grows
          onContentSizeChange={() => { if (messages.length) list.current?.scrollToEnd({ animated: true }); }}
          contentContainerStyle={chat.content}
        >
          {/* Welcome hero */}
          <View style={chat.welcome}>
            <View style={chat.welcomeIcon}><Sparkles size={27} color="#F3E7FF" /></View>
            <Text accessibilityRole="header" style={chat.title}>Your finance assistant</Text>
            <Text style={chat.subtitle}>
              {api
                ? 'Ask about your records, hold the mic to speak, or tell FinAgent what to log.'
                : 'Try an example with sample data.'}
            </Text>
          </View>

          {/* Example questions (always in demo; only before first message when signed in) */}
          {(!messages.length || !api) && (
            <View style={chat.prompts}>
              {prompts.map((item, index) => (
                <Pressable
                  key={item.title}
                  accessibilityRole="button"
                  onPress={() => void send(item.prompt(formatMonth(period)), index)}
                  style={({ pressed }) => [style.row, chat.prompt, pressed && { opacity: 0.7 }]}
                >
                  <BadgeIcon icon={item.icon} size={29} />
                  <Text style={[style.h3, grow]}>{item.title}</Text>
                  <ChevronRight size={16} color={colors.primary} />
                </Pressable>
              ))}
            </View>
          )}

          {messages.map(message => <MessageBubble key={message.id} message={message} sample={!api} />)}
          {busy && <Loading label="FinAgent is working" />}
        </ScrollView>
      </KeyboardScreen>
    </View>
  );
}

const chat = StyleSheet.create({
  shell: { width: '100%', maxWidth: layout.maxChat, alignSelf: 'center' },
  // Cover parent but invisible / non-interactive when another tab is open
  hidden: { position: 'absolute', opacity: 0, left: 0, right: 0, top: 0, bottom: 0, zIndex: -1 },
  content: { gap: space.md, paddingHorizontal: space.lg, paddingTop: space.md, paddingBottom: space.lg, flexGrow: 1 },
  welcome: { borderRadius: radius.xl, backgroundColor: colors.plum, padding: space.lg, gap: space.sm },
  welcomeIcon: { backgroundColor: '#67488B', width: 49, height: 49, alignItems: 'center', justifyContent: 'center', borderRadius: radius.md },
  title: { color: colors.surface, fontSize: 27, fontWeight: '800', letterSpacing: -0.7 },
  subtitle: { color: '#E3D5EF', fontSize: 14, lineHeight: 20 },
  prompts: { gap: space.sm },
  prompt: { backgroundColor: colors.surface, padding: space.sm + 1, minHeight: 52, borderWidth: 1, borderColor: colors.line, borderRadius: radius.md },
});
