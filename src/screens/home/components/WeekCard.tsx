import { Tap } from '@/components/ui';
import { Chip, Corpus, Font, PastelBright, tabular, Type } from '@/constants/theme';
import MoneyArt from './MoneyArt';
import type { Transaction } from '@/types/transaction';
import { formatINR } from '@/utils/format';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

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

// This week as a strip of seven day capsules (Monday first): today filled, a dot on each day you spent,
// days still to come faint. Tap a day to read its total under the strip. The header opens Insights.
export default function WeekCard({ tx, onPress }: { tx: Transaction[]; onPress: () => void }) {
  const w = weekSpend(tx);
  const p = PastelBright.lilac;
  const [pick, setPick] = useState(w.todayIdx);
  const diff = w.total - w.last;
  const vs = w.last === 0 && w.total === 0 ? 'Nothing spent yet this week'
    : w.last === 0 ? 'Nothing by this day last week'
    : diff === 0 ? 'Same as last week by this day'
    : `${formatINR(Math.round(Math.abs(diff)))} ${diff > 0 ? 'more' : 'less'} than last week by this day`;
  const day = w.dates[pick];
  const label = pick === w.todayIdx ? 'Today' : `${NAMES[pick]} ${day.getDate()}`;
  const read = pick > w.todayIdx ? `${label} is still to come.`
    : w.sums[pick] > 0 ? `${label}: ${formatINR(Math.round(w.sums[pick]))} on ${w.counts[pick]} ${w.counts[pick] === 1 ? 'entry' : 'entries'}.`
    : `${label}: nothing spent.`;
  return (
    <View style={[st.card, { backgroundColor: p.bg }]}>
      <View style={st.art} pointerEvents="none"><MoneyArt kind="calendar" t={p} size={92} /></View>
      <Tap onPress={onPress} scaleTo={0.99} style={st.head} accessibilityRole="button" accessibilityLabel={`This week ${formatINR(Math.round(w.total))} spent. ${vs}. Open Insights`}>
        <View style={{ flex: 1, gap: 2 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <Text style={[st.title, { color: p.fg }]}>This week</Text>
            <Ionicons name="chevron-forward" size={14} color={p.fg} />
          </View>
          <Text style={[st.big, { color: p.fg }]}>{formatINR(Math.round(w.total))}</Text>
          <Text style={[st.sub, { color: p.fg }]}>{vs}</Text>
        </View>
      </Tap>
      <View style={st.strip} accessibilityRole="tablist">
        {w.sums.map((v, i) => {
          const today = i === w.todayIdx;
          const future = i > w.todayIdx;
          const on = i === pick;
          return (
            <Tap key={i} onPress={() => setPick(i)} scaleTo={0.94}
              style={[st.cap, { borderColor: p.fg + '33' }, today && { backgroundColor: p.fg, borderColor: p.fg }, on && !today && { borderColor: p.fg }, future && { opacity: 0.45 }]}
              accessibilityRole="tab" accessibilityState={{ selected: on }}
              accessibilityLabel={`${NAMES[i]} ${w.dates[i].getDate()}${future ? ', still to come' : v > 0 ? `, ${formatINR(Math.round(v))}` : ', nothing spent'}`}>
              <View style={[st.dot, { backgroundColor: v > 0 ? (today ? Chip.orange : p.icon) : 'transparent' }]} />
              <Text style={[st.capDay, { color: today ? p.bg : p.fg }]}>{NAMES[i]}</Text>
              <Text style={[st.capNum, { color: today ? p.bg : p.fg }]}>{w.dates[i].getDate()}</Text>
            </Tap>
          );
        })}
      </View>
      <Text style={[st.read, { color: p.fg }]} accessibilityLiveRegion="polite">{read}</Text>
    </View>
  );
}

const st = StyleSheet.create({
  card: { borderRadius: 24, padding: 16, gap: 14, overflow: 'hidden' },
  art: { position: 'absolute', top: -10, right: -14, transform: [{ rotate: '8deg' }] },
  head: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  title: { fontSize: Type.body, fontFamily: Font.display, color: Corpus.textMuted },
  big: { fontSize: Type.h1, fontFamily: Font.displayBold, color: Corpus.text, letterSpacing: -0.6, ...tabular },
  sub: { fontSize: Type.small, color: Corpus.textMuted, opacity: 0.8, paddingRight: 70, ...tabular },
  strip: { flexDirection: 'row', gap: 6 },
  cap: { flex: 1, alignItems: 'center', gap: 3, paddingTop: 8, paddingBottom: 10, borderRadius: 999, borderWidth: 1, borderColor: Corpus.border },
  capOn: { borderColor: Corpus.text },
  capToday: { backgroundColor: Corpus.text, borderColor: Corpus.text },
  dot: { width: 6, height: 6, borderRadius: 3 },
  capDay: { fontSize: Type.small, color: Corpus.textMuted },
  capNum: { fontSize: Type.label, fontFamily: Font.displayBold, color: Corpus.text, ...tabular },
  capInk: { color: Corpus.bg },
  read: { fontSize: Type.body, color: Corpus.textMuted, opacity: 0.85, ...tabular },
});
