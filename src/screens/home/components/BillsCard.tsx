import { Tap } from '@/components/ui';
import { Chip, Corpus, Font, PastelBright, tabular, Type } from '@/constants/theme';
import { compactINR } from '@/utils/format';
import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import MoneyArt from './MoneyArt';

export type BillLine = {
  key: string;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  amount: number;          // what this kind costs: due this month, or owed on cards
  sub: string;             // when the next one is due, or how to start
  urgent?: 'late' | 'soon';
  empty?: boolean;         // nothing added yet: the sub says how to add one
  onPress: () => void;
};

const COLOR: Record<string, string> = { emis: Chip.purple, cards: Chip.orange, bills: Chip.teal };

// Bills and EMIs on Today: one card, one total, one row per kind. A bar under the total
// shows how the money to pay splits between EMIs, cards and the other bills.
export default function BillsCard({ total, lines, onPress }: { total: number; lines: BillLine[]; onPress: () => void }) {
  const p = PastelBright.lilac;
  const parts = lines.filter((l) => !l.empty && l.amount > 0);
  const sum = parts.reduce((a, l) => a + l.amount, 0) || 1;
  return (
    <View style={[s.card, { backgroundColor: p.bg }]}>
      <View style={s.art} pointerEvents="none"><MoneyArt kind="bills" t={p} size={84} /></View>
      <Tap onPress={onPress} scaleTo={0.99} style={s.head} accessibilityRole="button" accessibilityLabel={`Bills and EMIs, ${compactINR(Math.round(total))} to pay`}>
        <View style={s.titleRow}>
          <Text style={[s.title, { color: p.fg }]}>Bills and EMIs</Text>
          <Ionicons name="chevron-forward" size={15} color={p.fg} />
        </View>
        <Text style={[s.total, { color: p.fg }]}>{compactINR(Math.round(total))}</Text>
        <Text style={[s.totalSub, { color: p.fg }]}>{total > 0 ? 'to pay this month' : 'Nothing left to pay this month'}</Text>
      </Tap>
      {parts.length > 0 && (
        <View style={s.bar}>
          {parts.map((l) => <View key={l.key} style={{ flex: l.amount / sum, minWidth: 6, height: 8, borderRadius: 4, backgroundColor: COLOR[l.key] ?? p.icon }} />)}
        </View>
      )}
      <View>
        {lines.map((l) => (
          <Pressable key={l.key} onPress={l.onPress} style={({ pressed }) => [s.row, { borderTopColor: p.fg + '22' }, pressed && { opacity: 0.7 }]} accessibilityRole="button" accessibilityLabel={`${l.label}: ${l.empty ? '' : compactINR(Math.round(l.amount))} ${l.sub}`}>
            <View style={[s.icon, { backgroundColor: Corpus.sheen }]}>
              <Ionicons name={l.icon} size={16} color={COLOR[l.key] ?? p.icon} />
            </View>
            <View style={{ flex: 1, gap: 1 }}>
              <Text style={[s.label, { color: p.fg }]} numberOfLines={1}>{l.label}</Text>
              <Text style={[s.sub, { color: p.fg }]} numberOfLines={1}>{l.sub}</Text>
            </View>
            {l.urgent && (
              <View style={[s.pill, { backgroundColor: l.urgent === 'late' ? Corpus.danger : Corpus.warning }]}>
                <Text style={s.pillText}>{l.urgent === 'late' ? 'Late' : 'Soon'}</Text>
              </View>
            )}
            {!l.empty && l.amount > 0 && <Text style={[s.amount, { color: p.fg }]}>{compactINR(Math.round(l.amount))}</Text>}
            {!l.empty && l.amount <= 0 && <Ionicons name="checkmark-circle" size={20} color={Corpus.income} />}
            {l.empty && <Ionicons name="add-circle" size={20} color={p.icon} />}
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  card: { borderRadius: 24, padding: 16, paddingBottom: 6, gap: 12, overflow: 'hidden' },
  art: { position: 'absolute', top: -10, right: -14, transform: [{ rotate: '8deg' }] },
  head: { gap: 2, paddingRight: 72 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  title: { fontSize: Type.label, fontFamily: Font.displayBold },
  total: { fontSize: Type.h1, fontFamily: Font.displayBold, letterSpacing: -0.6, marginTop: 4, ...tabular },
  totalSub: { fontSize: Type.small, opacity: 0.8 },
  bar: { flexDirection: 'row', gap: 3 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 11, borderTopWidth: 1 },
  icon: { width: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  label: { fontSize: Type.body, fontFamily: Font.display },
  sub: { fontSize: Type.small, opacity: 0.75, ...tabular },
  amount: { fontSize: Type.body, fontFamily: Font.displayBold, ...tabular },
  pill: { borderRadius: 999, paddingHorizontal: 8, paddingVertical: 2 },
  pillText: { fontSize: Type.micro, fontFamily: Font.displayBold, color: Corpus.sheen },
});
