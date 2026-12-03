import { Tap } from '@/components/ui';
import { BillsInk as B, Font, tabular, Type } from '@/constants/theme';
import { compactINR } from '@/utils/format';
import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import MoneyArt from './MoneyArt';

export type BillLine = {
  key: 'emis' | 'cards' | 'bills';
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  amount: number;          // what this kind costs: due this month, or owed on cards
  sub: string;             // when the next one is due, or how to start
  urgent?: 'late' | 'soon';
  empty?: boolean;         // nothing added yet: the sub says how to add one
  onPress: () => void;
};

// The receipt sticker: white paper, dark ink, the band in the other-bills tint
const STICKER = { bg: B.bg, fg: B.sticker, icon: B.bills };

// Bills and EMIs on Today: one ink card, one total, one row per kind. A bar under the total
// shows how the money to pay splits between EMIs, cards and the other bills, in each kind's tint.
export default function BillsCard({ total, lines, onPress }: { total: number; lines: BillLine[]; onPress: () => void }) {
  const parts = lines.filter((l) => !l.empty && l.amount > 0);
  const sum = parts.reduce((a, l) => a + l.amount, 0) || 1;
  return (
    <View style={s.card}>
      <View style={s.art} pointerEvents="none"><MoneyArt kind="bills" t={STICKER} size={84} /></View>
      <Tap onPress={onPress} scaleTo={0.99} style={s.head} accessibilityRole="button" accessibilityLabel={`Bills and EMIs, ${compactINR(Math.round(total))} to pay`}>
        <View style={s.titleRow}>
          <Text style={s.title}>Bills and EMIs</Text>
          <Ionicons name="chevron-forward" size={15} color={B.sub} />
        </View>
        <Text style={s.total}>{compactINR(Math.round(total))}</Text>
        <Text style={s.totalSub}>{total > 0 ? 'to pay this month' : 'Nothing left to pay this month'}</Text>
      </Tap>
      {parts.length > 0 && (
        <View style={s.bar}>
          {parts.map((l) => <View key={l.key} style={[s.seg, { flex: l.amount / sum, backgroundColor: B[l.key] }]} />)}
        </View>
      )}
      <View>
        {lines.map((l) => (
          <Pressable key={l.key} onPress={l.onPress} style={({ pressed }) => [s.row, pressed && { opacity: 0.7 }]} accessibilityRole="button" accessibilityLabel={`${l.label}: ${l.empty ? '' : compactINR(Math.round(l.amount))} ${l.sub}`}>
            <View style={[s.icon, { backgroundColor: B[l.key] }]}>
              <Ionicons name={l.icon} size={16} color={B.pillInk} />
            </View>
            <View style={{ flex: 1, gap: 1 }}>
              <Text style={s.label} numberOfLines={1}>{l.label}</Text>
              <Text style={s.sub} numberOfLines={1}>{l.sub}</Text>
            </View>
            {l.urgent && (
              <View style={[s.pill, { backgroundColor: l.urgent === 'late' ? B.late : B.soon }]}>
                <Text style={s.pillText}>{l.urgent === 'late' ? 'Late' : 'Soon'}</Text>
              </View>
            )}
            {!l.empty && l.amount > 0 && <Text style={s.amount}>{compactINR(Math.round(l.amount))}</Text>}
            {!l.empty && l.amount <= 0 && <Ionicons name="checkmark-circle" size={20} color={B.paid} />}
            {l.empty && <Ionicons name="add-circle" size={20} color={B.sub} />}
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  card: { borderRadius: 24, padding: 16, paddingBottom: 6, gap: 12, overflow: 'hidden', backgroundColor: B.bg, borderWidth: 1, borderColor: B.edge },
  art: { position: 'absolute', top: -10, right: -14, transform: [{ rotate: '8deg' }] },
  head: { gap: 2, paddingRight: 72 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  title: { fontSize: Type.label, fontFamily: Font.displayBold, color: B.fg },
  total: { fontSize: Type.h1, fontFamily: Font.displayBold, letterSpacing: -0.6, marginTop: 4, color: B.fg, ...tabular },
  totalSub: { fontSize: Type.small, color: B.sub },
  bar: { flexDirection: 'row', gap: 3 },
  seg: { minWidth: 6, height: 8, borderRadius: 4 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 11, borderTopWidth: 1, borderTopColor: B.line },
  icon: { width: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  label: { fontSize: Type.body, fontFamily: Font.display, color: B.fg },
  sub: { fontSize: Type.small, color: B.sub, ...tabular },
  amount: { fontSize: Type.body, fontFamily: Font.displayBold, color: B.fg, ...tabular },
  pill: { borderRadius: 999, paddingHorizontal: 8, paddingVertical: 2 },
  pillText: { fontSize: Type.micro, fontFamily: Font.displayBold, color: B.pillInk },
});
