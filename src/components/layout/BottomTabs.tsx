/**
 * BottomTabs — main app navigation bar.
 *
 * React Native:
 * - flexDirection: 'row' puts tabs side by side
 * - each tab uses flex: 1 so they share width equally
 * - accessibilityRole="tab" helps screen readers
 *
 * Visual note: Ask AI gets a darker plum icon background so it stands out.
 */
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { tabs, type Tab } from '../../constants/navigation';
import { colors } from '../../theme';

export function BottomTabs({ tab, onNavigate }: { tab: Tab; onNavigate: (tab: Tab) => void }) {
  return (
    <View style={shell.navBorder}>
      <View style={shell.nav}>
        {tabs.map(item => {
          const selected = tab === item.key;
          const ai = item.key === 'assistant';
          const Icon = item.icon;
          return (
            <Pressable
              accessibilityRole="tab"
              accessibilityState={{ selected }}
              key={item.key}
              onPress={() => onNavigate(item.key)}
              style={({ pressed }) => [shell.tab, pressed && { opacity: 0.6 }]}
            >
              <View style={[shell.tabIcon, selected && { backgroundColor: colors.lavender }, ai && shell.aiTab]}>
                <Icon
                  size={ai ? 21 : 19}
                  strokeWidth={2.2}
                  color={ai ? colors.surface : selected ? colors.primary : colors.muted}
                />
              </View>
              {/* numberOfLines={1} prevents long labels wrapping on small phones */}
              <Text numberOfLines={1} style={[shell.tabLabel, (selected || ai) && { color: colors.primary, fontWeight: '800' }]}>
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const shell = StyleSheet.create({
  navBorder: { backgroundColor: colors.surface, borderTopWidth: 1, borderTopColor: colors.line },
  nav: { flexDirection: 'row', width: '100%', maxWidth: 670, alignSelf: 'center', minHeight: 60, paddingHorizontal: 5, paddingVertical: 5 },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 3, minWidth: 0 },
  tabIcon: { width: 41, height: 29, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  aiTab: { backgroundColor: colors.plum, width: 42, height: 32, borderRadius: 12 },
  tabLabel: { fontSize: 10, fontWeight: '600', color: colors.muted },
});
