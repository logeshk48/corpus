import { Tap } from '@/components/ui';
import { Corpus, Font, PastelBright, Type } from '@/constants/theme';
import MoneyArt from './MoneyArt';
import type { MoneyReminder } from '@/utils/debtReminders';
import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { needStyles } from './CatchUpCard';

const TAG = {
  overdue: { text: 'Overdue', color: Corpus.danger, bg: Corpus.dangerTint },
  today: { text: 'Today', color: Corpus.warning, bg: Corpus.warningTint },
  soon: { text: 'Soon', color: Corpus.warning, bg: Corpus.warningTint },
  later: { text: 'Later', color: Corpus.textMuted, bg: Corpus.cardAlt },
};

// Your own to-do list for money: people to ask or repay, and money that will run short
export default function MoneyReminders({ items, onPress }: { items: MoneyReminder[]; onPress: (r?: MoneyReminder) => void }) {
  if (items.length === 0) return null;
  const p = PastelBright.rose;
  return (
    <View style={[needStyles.card, s.card, needStyles.paper, { backgroundColor: p.bg }]}>
      <View style={needStyles.art} pointerEvents="none"><MoneyArt kind="alarm" t={p} size={92} /></View>
      <Tap onPress={() => onPress()} scaleTo={0.99} style={[s.head, { paddingRight: 64 }]} accessibilityRole="button">
        <View style={{ flex: 1 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <Text style={[needStyles.title, { color: p.fg, fontFamily: Font.displayBold }]}>Money reminders</Text>
            <Ionicons name="chevron-forward" size={15} color={p.fg} />
          </View>
          <Text style={[needStyles.text, { color: p.fg, opacity: 0.8 }]}>{items.length} to sort out</Text>
        </View>
      </Tap>
      {items.slice(0, 3).map((r) => {
        // a money shortfall isn't late, it's something to plan for
        const t = r.id === 'short' ? { text: 'Plan ahead', color: Corpus.warning, bg: Corpus.warningTint } : TAG[r.urgency];
        return (
          <Pressable key={r.id} onPress={() => onPress(r)} style={({ pressed }) => [s.row, { borderTopColor: p.fg + '26' }, pressed && { opacity: 0.7 }]} accessibilityRole="button">
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={[s.title, { color: p.fg }]}>{r.title}</Text>
              <Text style={[needStyles.text, { color: p.fg, opacity: 0.8 }]}>{r.body}</Text>
            </View>
            {/* outlined pills on paper; overdue is filled so it still stands out */}
            <View style={[s.tag, r.urgency === 'overdue' ? { backgroundColor: p.fg } : { borderWidth: 1.5, borderColor: p.icon }]}>
              <Text style={[s.tagText, { color: r.urgency === 'overdue' ? p.bg : p.fg }]}>{t.text}</Text>
            </View>
          </Pressable>
        );
      })}
      {items.length > 3 && <Text style={[s.more, { color: p.fg }]}>{items.length - 3} more in Lent and borrowed</Text>}
    </View>
  );
}

const s = StyleSheet.create({
  card: { flexDirection: 'column', alignItems: 'stretch', gap: 12 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingTop: 12, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: Corpus.border },
  title: { fontSize: Type.bodyLg, fontFamily: Font.display, color: Corpus.text },
  tag: { paddingHorizontal: 9, paddingVertical: 4, borderRadius: 999 },
  tagText: { fontSize: Type.small, fontFamily: Font.display },
  more: { fontSize: Type.small, color: Corpus.textMuted },
});
