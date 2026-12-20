import { Tap } from '@/components/ui';
import { Chip, Corpus, Font, tabular, Type } from '@/constants/theme';
import type { Transaction } from '@/types/transaction';
import { compactINR, formatINR } from '@/utils/format';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { haptic } from '@/utils/haptics';

// Spending for each day of this week (Monday first), and last week up to the same day for comparison
export function weekSpend(tx: Transaction[], now = new Date()) {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const monday = new Date(today);
  monday.setDate(today.getDate() - ((today.getDay() + 6) % 7));
  const sums = [0, 0, 0, 0, 0, 0, 0];
  const counts = [0, 0, 0, 0, 0, 0, 0];
  const todayIdx = (today.getDay() + 6) % 7;
  let last = 0;
  for (const t of tx) {
    if (t.type !== 'expense') continue;
    const d = new Date(t.date);
    const i = Math.floor((new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() - monday.getTime()) / 86_400_000);
    if (i >= 0 && i < 7) { sums[i] += t.amount; counts[i] += 1; }
    else if (i >= -7 && i < -7 + todayIdx + 1) last += t.amount;
  }
  const total = sums.reduce((a, b) => a + b, 0);
  const dates = sums.map((_, k) => new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + k));
  return { sums, counts, dates, todayIdx, total, avg: total / (todayIdx + 1), last };
}

const NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

// "This week" from the version 5 board: seven small columns, Monday first, each with what you spent on top
// and a bar scaled to the week's biggest day. Today is outlined in amber, days to come are faint.
// The line on the right compares with last week up to the same day. Tap a day to read it below.
export default function WeekCard({ tx, onPress }: { tx: Transaction[]; onPress: () => void }) {
  const w = weekSpend(tx);
  const [pick, setPick] = useState(w.todayIdx);
  const diff = w.total - w.last;
  const vs = w.last === 0 && w.total === 0 ? 'Nothing spent yet'
    : w.last === 0 ? 'Nothing by now last week'
    : Math.abs(diff) < 1 ? 'Same as last week'
    : `${formatINR(Math.round(Math.abs(diff)))} ${diff > 0 ? 'more' : 'less'} than last week`;
  const vsColor = w.last > 0 && diff < 0 ? Corpus.income : w.last > 0 && diff > 0 ? Corpus.warning : Corpus.textMuted;
  const top = Math.max(1, ...w.sums);
  const day = w.dates[pick];
  const label = pick === w.todayIdx ? 'Today' : `${NAMES[pick]} ${day.getDate()}`;
  const read = pick > w.todayIdx ? `${label} is still to come.`
    : w.sums[pick] > 0 ? `${label}: ${formatINR(Math.round(w.sums[pick]))} on ${w.counts[pick]} ${w.counts[pick] === 1 ? 'entry' : 'entries'}. ${formatINR(Math.round(w.total))} this week so far.`
    : `${label}: nothing spent. ${formatINR(Math.round(w.total))} this week so far.`;
  return (
    <View style={st.wrap}>
      <Tap onPress={onPress} scaleTo={0.99} style={st.head} accessibilityRole="button" accessibilityLabel={`This week, ${formatINR(Math.round(w.total))} spent. ${vs} by this day. Opens Insights`}>
        <Text style={st.title} accessibilityRole="header">This week</Text>
        <Text style={[st.vs, { color: vsColor }]} numberOfLines={1}>{vs}</Text>
      </Tap>
      <View style={st.grid} accessibilityRole="tablist">
        {w.sums.map((v, i) => {
          const today = i === w.todayIdx;
          const future = i > w.todayIdx;
          const on = i === pick;
          const h = v > 0 ? Math.max(4, Math.round((v / top) * 40)) : 0;
          return (
            <Tap key={i} onPress={() => { if (i !== pick) haptic.tick(); setPick(i); }} scaleTo={0.94}
              style={[st.col, today && st.colToday, on && !today && st.colOn]}
              accessibilityRole="tab" accessibilityState={{ selected: on }}
              accessibilityLabel={`${NAMES[i]} ${w.dates[i].getDate()}${future ? ', still to come' : v > 0 ? `, ${formatINR(Math.round(v))}` : ', nothing spent'}`}>
              <Text style={st.amt} numberOfLines={1}>{v > 0 ? compactINR(Math.round(v)) : ''}</Text>
              <View style={st.barTrack}>
                <View style={[st.bar, { height: h, backgroundColor: today ? Chip.orange : Chip.indigo }]} />
              </View>
              <Text style={[st.day, today && { color: Corpus.warning }, future && { color: Corpus.textFaint }]}>{NAMES[i][0]}</Text>
            </Tap>
          );
        })}
      </View>
      <Text style={st.read} accessibilityLiveRegion="polite">{read}</Text>
    </View>
  );
}

const st = StyleSheet.create({
  wrap: { gap: 10 },
  head: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 10, paddingHorizontal: 4 },
  title: { fontSize: Type.h3, fontFamily: Font.displayBold, color: Corpus.text },
  vs: { flexShrink: 1, fontSize: Type.body, fontFamily: Font.display, ...tabular },
  grid: { flexDirection: 'row', gap: 6 },
  col: { flex: 1, alignItems: 'center', gap: 6, paddingTop: 10, paddingBottom: 8, borderRadius: 16, backgroundColor: Corpus.card, borderWidth: 1, borderColor: Corpus.border },
  colToday: { backgroundColor: Corpus.warningTint, borderColor: Corpus.warning },
  colOn: { borderColor: Corpus.text },
  amt: { height: 13, fontSize: Type.micro, fontFamily: Font.displayBold, color: Corpus.textMuted, ...tabular },
  barTrack: { width: 8, height: 40, borderRadius: 4, backgroundColor: Corpus.cardAlt, justifyContent: 'flex-end', overflow: 'hidden' },
  bar: { width: 8, borderRadius: 4 },
  day: { fontSize: Type.small, fontFamily: Font.displayBold, color: Corpus.textMuted },
  read: { fontSize: Type.body, color: Corpus.textMuted, paddingHorizontal: 4, ...tabular },
});
