/**
 * MessageBubble — one chat message in Ask AI.
 *
 * User messages → purple bubble on the right
 * Agent messages → white card on the left
 *
 * Text chips you may see:
 * - "Writes allowed" → this user message permitted AI to change records
 * - "Sample reply"   → demo mode (not a real backend answer)
 * - "FinAgent"       → real assistant reply
 * - "Agent activity" → tools the backend agent called (create transaction, etc.)
 *
 * Reply() lightly formats markdown-ish text (**bold**, bullets).
 */
import { StyleSheet, Text, View } from 'react-native';
import { CircleCheck, CircleX, Sparkles } from 'lucide-react-native';
import { colors, grow, style } from '../../theme';
import type { ChatMessage } from '../../types/chat';
import { label } from '../../utils/labels';
import { BadgeIcon, Notice, Pill } from '../ui';

/** Tiny markdown helper: strip # headings, turn -/* into bullets, bold **text** */
function Reply({ text }: { text: string }) {
  const body = text.replace(/^#{1,6}\s+/gm, '').replace(/^[-*]\s/gm, '• ');
  return (
    <Text selectable style={style.body}>
      {body.split(/(\*\*[^*]+\*\*)/).map((part, index) =>
        part.startsWith('**')
          ? <Text key={index} style={{ fontWeight: '800' }}>{part.slice(2, -2)}</Text>
          : part)}
    </Text>
  );
}

export function MessageBubble({ message, sample }: { message: ChatMessage; sample: boolean }) {
  if (message.role === 'user') {
    return (
      <View style={chat.userBubble}>
        {message.writes && <Pill bg={colors.amber} color={colors.gold}>Writes allowed</Pill>}
        <Text selectable style={[style.body, { color: colors.surface }]}>{message.body}</Text>
      </View>
    );
  }

  return (
    <View style={[style.card, chat.reply]}>
      <View style={style.row}>
        <BadgeIcon icon={Sparkles} size={28} />
        <Text style={style.h3}>{sample ? 'Sample reply' : 'FinAgent'}</Text>
      </View>
      {message.error ? <Notice text={message.body} /> : <Reply text={message.body} />}
      {!!message.tools?.length && (
        <View style={chat.tools}>
          <Text style={style.caption}>Agent activity</Text>
          {message.tools.map((tool, index) => (
            <View key={`${tool.toolName}-${index}`} style={style.row}>
              {tool.result.success
                ? <CircleCheck size={15} color={colors.green} />
                : <CircleX size={15} color={colors.red} />}
              <Text style={[style.caption, grow]}>
                {label(tool.toolName)}
                {!tool.result.success && tool.result.error ? ` · ${tool.result.error}` : ''}
              </Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

const chat = StyleSheet.create({
  // alignSelf: 'flex-end' pins the bubble to the right (chat-app style)
  userBubble: {
    maxWidth: '88%',
    alignSelf: 'flex-end',
    backgroundColor: colors.primary,
    padding: 13,
    borderRadius: 19,
    borderBottomRightRadius: 4,
    gap: 6,
  },
  reply: { gap: 8, borderBottomLeftRadius: 4 },
  tools: { marginTop: 4, paddingTop: 9, borderTopWidth: 1, borderTopColor: colors.line, gap: 5 },
});
