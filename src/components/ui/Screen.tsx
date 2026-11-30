import PaperBand, { paper as paperFor } from '@/components/fx/PaperBand';
import { Chip, Corpus, Space } from '@/constants/theme';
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
  const paper = color ? paperFor(color) : null;
  const c = useNavChrome({ ...chrome, ink: paper?.fg });
  const glyph = icon === '' ? undefined : icon ?? ICONS[chrome.title];
  return (
    <View style={st.root}>
      {/* a flat band of paper in the screen's colour, scrolling away with the page */}
      {color && <PaperBand color={color} height={c.padTop + 150} scrollY={c.scrollY} icon={glyph} />}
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
  content: { paddingHorizontal: Space.md, gap: Space.md + 2 },
});
