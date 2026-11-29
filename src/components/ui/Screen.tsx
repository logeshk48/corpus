import { Chip, Corpus, PastelBright, Space, type PastelName } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { Children, Fragment, isValidElement, type ReactNode } from 'react';
import { Animated, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Reanimated, { FadeInDown } from 'react-native-reanimated';
import { useNavChrome, type ChromeOptions } from './NavChrome';

// Each main screen has its own colour band behind the title, with its icon as a big faint sticker
const TONES: Record<string, string> = {
  Accounts: Chip.blue, Budgets: Chip.orange, People: Chip.pink, Jars: Chip.yellow, Income: Chip.green, 'Net worth': Chip.indigo, Bills: Chip.red, Reminders: Chip.teal, 'Wealth score': Chip.purple, Settings: Chip.gray,
};
const ICONS: Record<string, string> = {
  Accounts: 'wallet', Budgets: 'pie-chart', People: 'people', Jars: 'flask', Income: 'trending-up', 'Net worth': 'stats-chart', Bills: 'receipt',
  Reminders: 'alarm', 'Wealth score': 'speedometer', Settings: 'settings', Subscriptions: 'radio', Challenges: 'trophy', Debts: 'card', 'Tax summary': 'document-text', 'Year report': 'calendar',
};
// The band is bright pastel paper (like a sticky note), picked from the screen colour's hue
function paperOf(c: string): PastelName {
  const m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(c);
  if (!m) return 'lilac';
  const [r, g, b] = m.slice(1).map((x) => parseInt(x, 16) / 255);
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
  if (d < 0.12) return 'lilac'; // greys
  const h = (max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60;
  return h < 18 ? 'rose' : h < 42 ? 'peach' : h < 68 ? 'butter' : h < 165 ? 'mint' : h < 250 ? 'sky' : h < 325 ? 'lilac' : 'rose';
}

// Sections arrive one after another, 55 ms apart (fragments are opened up so each card counts)
function flatten(children: ReactNode): ReactNode[] {
  return Children.toArray(children).flatMap((c) => (isValidElement<{ children?: ReactNode }>(c) && c.type === Fragment ? flatten(c.props.children) : [c]));
}

// A pushed screen with the iOS large title: wraps content in a scroll view under the fixed nav bar.
// For long lists use useNavChrome directly with a FlatList / SectionList (see TransactionsScreen).
export default function Screen({ children, contentStyle, keyboard, tone, icon, ...chrome }: ChromeOptions & {
  children: ReactNode; contentStyle?: StyleProp<ViewStyle>; keyboard?: boolean; tone?: string; icon?: string;
}) {
  const color = tone ?? TONES[chrome.title];
  const paper = color ? PastelBright[paperOf(color)] : null;
  const c = useNavChrome({ ...chrome, ink: paper?.fg });
  const glyph = icon ?? ICONS[chrome.title];
  return (
    <View style={st.root}>
      {paper && (
        // a flat band in the screen's colour, scrolling away with the page; the first card overlaps its edge
        <Animated.View pointerEvents="none" aria-hidden
          style={[st.band, { height: c.padTop + 150, backgroundColor: paper.bg, transform: [{ translateY: Animated.multiply(c.scrollY, -1) }] }]}>
          {glyph && <Ionicons name={glyph as keyof typeof Ionicons.glyphMap} size={168} color={paper.icon} style={st.sticker} />}
        </Animated.View>
      )}
      <Animated.ScrollView
        {...c.scrollProps}
        contentContainerStyle={[st.content, { paddingTop: c.padTop, paddingBottom: c.padBottom }, contentStyle]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps={keyboard ? 'handled' : undefined}
      >
        {c.title}
        {flatten(children).map((child, i) => (
          <Reanimated.View key={isValidElement(child) && child.key != null ? `${i}${child.key}` : i} entering={FadeInDown.delay(Math.min(i, 8) * 55).duration(380)}>
            {child}
          </Reanimated.View>
        ))}
      </Animated.ScrollView>
      {c.bar}
    </View>
  );
}

const st = StyleSheet.create({
  root: { flex: 1, backgroundColor: Corpus.bg },
  band: { position: 'absolute', top: 0, left: 0, right: 0, borderBottomLeftRadius: 40, borderBottomRightRadius: 40, overflow: 'hidden' },
  sticker: { position: 'absolute', right: -26, bottom: -40, opacity: 0.3, transform: [{ rotate: '-14deg' }] },
  content: { paddingHorizontal: Space.md, gap: Space.md + 2 },
});
