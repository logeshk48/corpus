import BezelRing from '@/components/charts/BezelRing';
import { Tap } from '@/components/ui';
import { Corpus, Font, PastelBright, tabular, Type, type PastelName } from '@/constants/theme';
import { formatINR } from '@/utils/format';
import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

// A payment you owe that isn't a bill (a credit card, money you borrowed), in the same family as the
// EMI cards: paper in its own tone, an icon or initial, a pill for when it's due, the amount to pay
// like a price tag, an optional bezel ring (limit used), and one line about it. Tap opens where it lives.
export default function DueCard({ tone, icon, initial, title, amount, amountSub, pill, late, soon, line, ring, onPress }: {
  tone: PastelName; icon?: keyof typeof Ionicons.glyphMap; initial?: string; title: string; amount: number; amountSub: string;
  pill: string; late?: boolean; soon?: boolean; line: string; ring?: { frac: number; center: string; label: string }; onPress: () => void;
}) {
  const p = PastelBright[tone];
  const ink = { color: p.fg };
  const pillBg = late ? Corpus.danger : soon ? Corpus.warning : p.fg;
  const pillFg = late || soon ? Corpus.onGold : p.bg; // readable on amber and red in both themes
  return (
    <Tap onPress={onPress} scaleTo={0.985} style={[s.card, { backgroundColor: p.bg }]} accessibilityRole="button"
      accessibilityLabel={`${title}: ${formatINR(Math.round(amount))} ${amountSub}. ${pill}. ${line}`}>
      <View style={s.head}>
        <View style={[s.badge, { backgroundColor: p.fg }]}>
          {initial ? <Text style={[s.initial, { color: p.bg }]}>{initial}</Text> : <Ionicons name={icon ?? 'card'} size={16} color={p.bg} />}
        </View>
        <Text style={[s.title, ink]} numberOfLines={1}>{title}</Text>
        <View style={[s.pill, { backgroundColor: pillBg }]}><Text style={[s.pillText, { color: pillFg }]}>{pill}</Text></View>
      </View>
      <View style={s.body}>
        <View style={{ flex: 1 }}>
          <View style={s.figure}>
            <Text style={[s.rupee, ink]}>₹</Text>
            <Text style={[s.big, ink]} numberOfLines={1}>{formatINR(Math.round(amount)).replace('₹', '')}</Text>
            <Text style={[s.soft, ink]}>{amountSub}</Text>
          </View>
          <Text style={[s.line, ink]} numberOfLines={2}>{line}</Text>
        </View>
        {ring && (
          <View style={{ alignItems: 'center' }}>
            <BezelRing frac={ring.frac} color={ring.frac > 0.7 ? Corpus.warning : p.fg} track={p.fg + '17'} center={ring.center} size={72} />
            <Text style={[s.ringLabel, ink]}>{ring.label}</Text>
          </View>
        )}
        {!ring && <Ionicons name="chevron-forward" size={18} color={p.fg} />}
      </View>
    </Tap>
  );
}

const s = StyleSheet.create({
  card: { borderRadius: 24, padding: 16, gap: 10, overflow: 'hidden' },
  head: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  badge: { width: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  initial: { fontSize: Type.label, fontFamily: Font.displayBold },
  title: { flex: 1, fontSize: Type.title, fontFamily: Font.displayBold },
  pill: { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 5 },
  pillText: { fontSize: Type.small, fontFamily: Font.displayBold, ...tabular },
  body: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  figure: { flexDirection: 'row', alignItems: 'baseline', gap: 5, flexWrap: 'wrap' },
  rupee: { fontSize: Type.title, fontFamily: Font.display, opacity: 0.7, marginRight: -3 },
  big: { fontSize: Type.h1, fontFamily: Font.displayBold, letterSpacing: -0.8, ...tabular },
  soft: { fontSize: Type.title, fontFamily: Font.serif, opacity: 0.75 },
  line: { fontSize: Type.body, opacity: 0.8, marginTop: 2, ...tabular },
  ringLabel: { fontSize: Type.caption, opacity: 0.75, marginTop: 2 },
});
