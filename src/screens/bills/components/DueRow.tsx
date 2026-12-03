import { Corpus, Font, Space, tabular, Type } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

// A payment that isn't a bill (a credit card's due, money you borrowed), laid out like a bill row:
// a date stub when there's a due date (tinted when it's close or late), then what it is and how much.
export default function DueRow({ date, daysLeft, icon, title, sub, amount, amountSub, onPress }: {
  date?: Date; daysLeft?: number; icon: string; title: string; sub: string; amount: string; amountSub: string; onPress: () => void;
}) {
  const late = daysLeft !== undefined && daysLeft < 0;
  const close = daysLeft !== undefined && daysLeft >= 0 && daysLeft <= 3;
  const tone = late ? { bg: Corpus.dangerTint, fg: Corpus.danger } : close ? { bg: Corpus.warningTint, fg: Corpus.warning } : { bg: Corpus.cardAlt, fg: Corpus.text };
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [s.row, pressed && { backgroundColor: Corpus.cardAlt }]} accessibilityRole="button" accessibilityLabel={`${title}, ${amount} ${amountSub}. ${sub}`}>
      <View style={[s.stub, { backgroundColor: tone.bg }]}>
        {date ? (
          <>
            <Text style={[s.day, { color: tone.fg }]}>{date.getDate()}</Text>
            <Text style={[s.mon, { color: tone.fg }]}>{date.toLocaleDateString('en-IN', { month: 'short' })}</Text>
          </>
        ) : <Ionicons name={icon as keyof typeof Ionicons.glyphMap} size={18} color={Corpus.textMuted} />}
      </View>
      <View style={s.perf} />
      <View style={s.body}>
        <Text style={s.name} numberOfLines={1}>{title}</Text>
        <Text style={[s.meta, (late || close) && { color: tone.fg }]} numberOfLines={2}>{sub}</Text>
      </View>
      <View style={{ alignItems: 'flex-end' }}>
        <Text style={s.amount}>{amount}</Text>
        <Text style={s.meta}>{amountSub}</Text>
      </View>
      <Ionicons name="chevron-forward" size={16} color={Corpus.textFaint} />
    </Pressable>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 62, paddingVertical: 10, paddingHorizontal: Space.md },
  stub: { width: 46, height: 50, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  perf: { alignSelf: 'stretch', width: 0, borderLeftWidth: 1.5, borderStyle: 'dashed', borderColor: Corpus.border, marginVertical: 4, marginLeft: -2 },
  day: { fontSize: Type.title, fontFamily: Font.displayBold, lineHeight: 20, ...tabular },
  mon: { fontSize: Type.caption, fontFamily: Font.display },
  body: { flex: 1, gap: 1 },
  name: { fontSize: Type.input, color: Corpus.text },
  meta: { fontSize: Type.body, color: Corpus.textMuted, lineHeight: 18, ...tabular },
  amount: { fontSize: Type.input, fontFamily: Font.display, color: Corpus.text, ...tabular },
});
