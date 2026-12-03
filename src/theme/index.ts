/**
 * THEME = shared design tokens for the whole app.
 * React Native styles are plain objects (like CSS-in-JS).
 * StyleSheet.create() optimizes them and helps catch typos.
 *
 * Tip: change colors/space here once → every screen updates.
 */
import { StyleSheet, type TextStyle, type ViewStyle } from 'react-native';

/** Brand + UI colors used across screens */
export const colors = {
  bg: '#F7F5FA',          // App background (soft lavender-gray)
  surface: '#FFFFFF',     // Cards / sheets / inputs
  ink: '#231A33',         // Main text
  muted: '#655C72',       // Secondary text / captions
  subtle: '#756C80',      // Placeholder text
  line: '#EAE4F1',        // Borders / dividers
  plum: '#312047',        // Dark hero panels
  primary: '#6942AA',     // Buttons / links / accents
  lavender: '#EEE5FA',    // Soft purple fills
  mint: '#DDF3EA',        // Positive / income accents
  green: '#246754',       // Success text/icons
  peach: '#F9E9E5',       // Warning / expense accents
  red: '#A64547',         // Errors / danger
  amber: '#FFF1D6',       // Soft warning chip
  gold: '#795313',        // Warning text
};

/** Spacing scale (padding / gap). Prefer these over magic numbers. */
export const space = { xs: 6, sm: 10, md: 14, lg: 18, xl: 24 } as const;

/** Corner radius scale for cards, buttons, inputs */
export const radius = { sm: 12, md: 16, lg: 20, xl: 24 } as const;

/** Layout limits so the UI looks good on phone AND wide web */
export const layout = {
  maxPage: 1010, // Main scroll content max width
  maxForm: 445,  // Sign-in form max width
  maxChat: 740,  // Ask AI chat max width
  tabBar: 64,    // Approx bottom tab height
} as const;

/**
 * Reusable text + layout styles.
 * In RN: flexDirection defaults to COLUMN (unlike web CSS which defaults to row).
 */
export const style = StyleSheet.create({
  // Typography
  title: { color: colors.ink, fontSize: 34, fontWeight: '800', letterSpacing: -1.45 }, // Page title
  h2: { color: colors.ink, fontSize: 20, fontWeight: '800', letterSpacing: -0.48 },     // Section title
  h3: { color: colors.ink, fontSize: 15, fontWeight: '700' },                           // Card / row title
  caption: { color: colors.muted, fontSize: 13, lineHeight: 19 },                       // Helper / meta text
  body: { color: colors.ink, fontSize: 15, lineHeight: 23 },                             // Paragraphs
  eyebrow: { color: colors.primary, fontWeight: '800', fontSize: 10, letterSpacing: 1.6 }, // Small uppercase label

  // Layout helpers
  row: { flexDirection: 'row', alignItems: 'center', gap: space.sm }, // Horizontal stack
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.sm }, // Space items apart
  card: { borderRadius: radius.xl, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, padding: space.lg - 1 },
  stack: { gap: space.md }, // Vertical list with consistent gaps
  page: {
    width: '100%',
    maxWidth: layout.maxPage,
    gap: space.lg,
    paddingHorizontal: space.lg - 1,
    paddingTop: space.xl - 4,
    paddingBottom: space.xl,
  },
});

/** Money amounts: tabular-nums keeps digits aligned in lists */
export const amountStyle: TextStyle = {
  color: colors.ink,
  fontWeight: '800',
  fontVariant: ['tabular-nums'],
  letterSpacing: -0.4,
};

/** flex: 1 = take remaining space; minWidth: 0 helps text truncate in rows */
export const grow: ViewStyle = { flex: 1, minWidth: 0 };

/** Fill parent height/width (common for screens) */
export const fill: ViewStyle = { flex: 1 };
