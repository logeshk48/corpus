import { Tap } from '@/components/ui';
import { CategoryChip, Chip, Corpus, Font, tabular, Type } from '@/constants/theme';
import type { Transaction } from '@/types/transaction';
import { compactINR, formatINR } from '@/utils/format';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

// "Today so far" from the version 5 board: today as a line from 6 am to midnight, a dot for each spend
// at the time you made it (bigger dot, bigger spend, coloured by category), and a "now" mark.
// Reads at a glance when the money went, which a single total can't show. Tap opens all entries.
const START = 6, SPAN = 18;
const pos = (d: Date) => Math.max(0, Math.min(1, (d.getHours() + d.getMinutes() / 60 - START) / SPAN));

export default function TodaySoFar({ tx, allowance, onPress }: { tx: Transaction[]; allowance: number; onPress: () => void }) {
  // the "now" mark moves on its own once a minute
  const [now, setNow] = useState(() => new Date());
  useEffect(() => { const t = setInterval(() => setNow(new Date()), 60_000); return () => clearInterval(t); }, []);
  const [w, setW] = useState(0);

  const list = [...tx].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  const total = list.reduce((a, x) => a + x.amount, 0);
  const max = Math.max(1, ...list.map((x) => x.amount));
  const nowX = pos(now);
  // labels only where they have room: skip one that would sit on top of the last label shown
  let lastLabel = -1;
  const dots = list.map((x) => {
    const p = pos(new Date(x.date));
    const size = Math.round(10 + 14 * Math.sqrt(x.amount / max));
    const label = w > 0 && (lastLabel < 0 || (p - lastLabel) * w > 44);
    if (label) lastLabel = p;
    return { id: x.id, p, size, color: CategoryChip[x.category] ?? Chip.gray, amount: compactINR(x.amount), label };
  });
  const over = allowance > 0 && total > allowance;
  const a11y = list.length === 0 ? 'Today so far: nothing spent yet' : `Today so far: ${formatINR(total)} of ${formatINR(allowance)} on ${list.length} ${list.length === 1 ? 'spend' : 'spends'}. Opens all entries`;

  return (
    <Tap onPress={onPress} scaleTo={0.99} style={s.card} accessibilityRole="button" accessibilityLabel={a11y}>
      <View style={s.head}>
        <Text style={s.title}>Today so far</Text>
        <Text style={[s.total, over && { color: Corpus.danger }]}>
          {formatINR(Math.round(total))}{allowance > 0 && <Text style={s.of}> of {formatINR(Math.round(allowance))}</Text>}
        </Text>
      </View>
      <View style={s.track} onLayout={(e) => setW(e.nativeEvent.layout.width)}>
        <View style={s.rail} />
        <View style={[s.done, { width: `${nowX * 100}%` }]} />
        {dots.map((d) => (
          <View key={d.id} style={[s.dot, { left: `${d.p * 100}%`, width: d.size, height: d.size, borderRadius: d.size / 2, marginLeft: -d.size / 2, top: 27 - d.size / 2, backgroundColor: d.color }]} />
        ))}
        {dots.filter((d) => d.label).map((d) => (
          <Text key={`l${d.id}`} style={[s.amt, { left: `${d.p * 100}%` }]} numberOfLines={1}>{d.amount}</Text>
        ))}
        <View style={[s.now, { left: `${nowX * 100}%` }]} />
        <Text style={[s.nowText, { left: `${nowX * 100}%` }]}>now</Text>
        {list.length === 0 && <Text style={s.empty}>Nothing spent yet today</Text>}
      </View>
      <View style={s.axis}>
        {['6 am', 'Noon', '6 pm', 'Midnight'].map((t) => <Text key={t} style={s.axisText}>{t}</Text>)}
      </View>
    </Tap>
  );
}

const s = StyleSheet.create({
  card: { backgroundColor: Corpus.card, borderRadius: 24, padding: 16, gap: 12, borderWidth: 1, borderColor: Corpus.border },
  head: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 8 },
  title: { fontSize: Type.label, fontFamily: Font.displayBold, color: Corpus.text },
  total: { fontSize: Type.label, fontFamily: Font.displayBold, color: Corpus.text, ...tabular },
  of: { fontFamily: Font.display, color: Corpus.textMuted },
  track: { height: 54 },
  rail: { position: 'absolute', left: 0, right: 0, top: 26, height: 2, borderRadius: 1, backgroundColor: Corpus.cardAlt },
  done: { position: 'absolute', left: 0, top: 26, height: 2, borderRadius: 1, backgroundColor: Chip.indigo },
  dot: { position: 'absolute', borderWidth: 2, borderColor: Corpus.card },
  amt: { position: 'absolute', top: 0, width: 60, marginLeft: -30, textAlign: 'center', fontSize: Type.caption, fontFamily: Font.displayBold, color: Corpus.text, ...tabular },
  now: { position: 'absolute', top: 18, width: 2, height: 18, marginLeft: -1, borderRadius: 1, backgroundColor: Corpus.text },
  nowText: { position: 'absolute', top: 40, width: 40, marginLeft: -20, textAlign: 'center', fontSize: Type.caption, fontFamily: Font.displayBold, color: Corpus.text },
  empty: { position: 'absolute', top: 0, left: 0, fontSize: Type.small, color: Corpus.textMuted },
  axis: { flexDirection: 'row', justifyContent: 'space-between' },
  axisText: { fontSize: Type.caption, color: Corpus.textMuted },
});
