import Spark from '@/components/charts/Spark';
import { Tap } from '@/components/ui';
import { Chip, Corpus, Font, PastelBright, tabular, Type, type PastelName } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { createContext, useContext, useState, type ReactNode } from 'react';
import MoneyArt from './MoneyArt';
import { compactINR } from '@/utils/format';
import { StyleSheet, Text, View } from 'react-native';

export type Shortcut = {
  key: string;
  label: string;
  icon: string;
  figure?: string;      // the number, when there is one: "₹5.2K", "72%"
  status: string;       // what the number means, or what to do: "you have", "Update balances"
  tone?: 'normal' | 'warn' | 'danger' | 'good';
  spark?: number[];     // last 14 days
  progress?: number;    // 0 to 1, drawn as a thin bar (budget used, jar goals reached)
  wide?: boolean;       // full width: the money you have leads
  visual?: ReactNode;   // a small picture of the figure, drawn along the bottom
  corner?: ReactNode;   // replaces the chevron in the top right
  level?: number;       // jars: how full Jarvy is (0 to 1)
  onPress: () => void;
};

const COLOR: Record<string, string> = { accounts: Chip.blue, budgets: Chip.orange, people: Chip.pink, jars: Chip.yellow, income: Chip.green };
// Each tile is bright paper in its own colour, with dark ink, like the jar and budget tiles
const PAPER: Record<string, PastelName> = { accounts: 'sky', budgets: 'peach', people: 'rose', jars: 'butter', income: 'mint' };
// The paper's ink reaches the little charts inside a tile so they stay readable on it
type Ink = { fg: string; icon: string; track: string };
const InkCtx = createContext<Ink | null>(null);
const useInk = () => useContext(InkCtx);

function Tile({ s, width }: { s: Shortcut; width: number }) {
  const color = COLOR[s.key] ?? Chip.gray;
  const t = PastelBright[PAPER[s.key] ?? 'lilac'];
  const ink: Ink = { fg: t.fg, icon: t.icon, track: t.fg + '1F' };
  const alert = s.tone === 'warn' || s.tone === 'danger';
  const barColor = s.tone === 'danger' ? Corpus.danger : s.tone === 'warn' ? Chip.orange : t.icon;
  const art = s.wide ? 124 : 86;
  return (
    <Tap onPress={s.onPress} scaleTo={0.98} style={[st.tile, { width, backgroundColor: t.bg }, s.wide && st.wide]} accessibilityRole="button" accessibilityLabel={`${s.label}: ${s.figure ?? ''} ${s.status}`}>
      <View style={[st.art, s.wide ? st.artWide : null]} pointerEvents="none">
        <MoneyArt kind={s.key} t={t} size={art} level={s.level} />
      </View>
      <View style={st.head}>
        <Text style={[st.label, { color: t.fg }]} numberOfLines={1}>{s.label}</Text>
        <Ionicons name="chevron-forward" size={15} color={t.fg} />
      </View>
      <InkCtx.Provider value={ink}>
        <View style={s.wide ? st.wideBody : st.body}>
          <View style={{ flex: 1, gap: 2 }}>
            {s.figure ? <Text style={[st.figure, s.wide && st.figureWide, { color: t.fg }]} numberOfLines={1}>{s.figure}</Text> : null}
            <View style={st.statusRow}>
              {alert && <Ionicons name="alert-circle" size={13} color={s.tone === 'danger' ? Corpus.danger : Chip.orange} />}
              <Text style={[st.status, !s.figure && st.statusOnly, { color: t.fg }]} numberOfLines={s.figure ? 1 : 2}>{s.status}</Text>
            </View>
          </View>
          {s.wide && s.spark && s.spark.length > 2 ? <Spark values={s.spark} color={t.icon} width={112} height={40} /> : null}
        </View>
        {s.visual}
        {s.visual == null && s.progress != null && (
          <View style={[st.track, { backgroundColor: ink.track }]}>
            <View style={[st.fill, { width: `${Math.min(1, Math.max(0, s.progress)) * 100}%`, backgroundColor: barColor }]} />
          </View>
        )}
      </InkCtx.Provider>
    </Tap>
  );
}

// Where the money you have sits: one bar split by account, the biggest named under it,
// and card dues called out on their own line
const SPLIT = [Chip.blue, Chip.teal, Chip.indigo, Chip.purple, Chip.green];
export function AccountSplit({ parts, due }: { parts: { name: string; amount: number }[]; due?: { name: string; amount: number } }) {
  const ink = useInk();
  const shown = parts.filter((p) => p.amount > 0).sort((a, b) => b.amount - a.amount);
  const total = shown.reduce((a, p) => a + p.amount, 0) || 1;
  return (
    <View style={{ gap: 8 }}>
      {shown.length > 0 && (
        <View style={st.split}>
          {shown.map((p, i) => <View key={p.name} style={{ flex: p.amount / total, minWidth: 6, height: 10, borderRadius: 5, backgroundColor: SPLIT[i % SPLIT.length] }} />)}
        </View>
      )}
      <View style={st.legend}>
        {shown.slice(0, 3).map((p, i) => (
          <View key={p.name} style={st.legendItem}>
            <View style={[st.legendDot, { backgroundColor: SPLIT[i % SPLIT.length] }]} />
            <Text style={[st.legendText, ink && { color: ink.fg }]} numberOfLines={1}>{p.name} {compactINR(Math.round(p.amount))}</Text>
          </View>
        ))}
      </View>
      {due && due.amount > 0 && (
        <View style={st.dueRow}>
          <Ionicons name="card" size={13} color={Corpus.danger} />
          <Text style={st.dueText}>{compactINR(Math.round(due.amount))} due on {due.name}</Text>
        </View>
      )}
    </View>
  );
}

// A bar with a tick where you'd be if you spent evenly through the month
export function PaceBar({ frac, pace, color }: { frac: number; pace: number; color: string }) {
  const ink = useInk();
  return (
    <View style={[st.paceTrack, ink && { backgroundColor: ink.track }]}>
      <View style={[st.paceFill, { width: `${Math.min(1, Math.max(0, frac)) * 100}%`, backgroundColor: color }]} />
      <View style={[st.paceTick, { left: `${Math.min(1, Math.max(0, pace)) * 100}%` }, ink && { backgroundColor: ink.fg }]} />
    </View>
  );
}

// Money people owe you against money you owe them
export function TwoSide({ get, pay }: { get: number; pay: number }) {
  const ink = useInk();
  const total = get + pay || 1;
  return (
    <View style={{ gap: 6 }}>
      <View style={st.split}>
        {get > 0 && <View style={{ flex: get / total, height: 10, borderRadius: 5, backgroundColor: Corpus.income }} />}
        {pay > 0 && <View style={{ flex: pay / total, height: 10, borderRadius: 5, backgroundColor: Chip.pink }} />}
        {get + pay === 0 && <View style={{ flex: 1, height: 10, borderRadius: 5, backgroundColor: ink?.track ?? Corpus.cardAlt }} />}
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Text style={[st.legendText, { color: ink?.fg ?? Corpus.income }]}>Get {compactINR(Math.round(get))}</Text>
        <Text style={[st.legendText, { color: ink?.fg ?? Chip.pink }]}>Pay {compactINR(Math.round(pay))}</Text>
      </View>
    </View>
  );
}

// The last few months side by side, this month solid
export function MiniBars({ values, labels, color }: { values: number[]; labels: string[]; color: string }) {
  const ink = useInk();
  const c = ink?.icon ?? color;
  const max = Math.max(...values, 1);
  return (
    <View style={st.bars}>
      {values.map((v, i) => (
        <View key={labels[i]} style={st.barCol}>
          <Text style={[st.barLabel, ink && { color: ink.fg }, i === values.length - 1 && { color: ink?.fg ?? Corpus.text, fontFamily: Font.display }]} numberOfLines={1}>{v > 0 ? compactINR(Math.round(v)).replace('₹', '') : ''}</Text>
          <View style={st.barSlot}>
            <View style={{ width: '100%', height: `${Math.max(6, (v / max) * 100)}%`, borderRadius: 4, backgroundColor: c, opacity: i === values.length - 1 ? 1 : 0.35 }} />
          </View>
          <Text style={[st.barLabel, ink && { color: ink.fg }]}>{labels[i]}</Text>
        </View>
      ))}
    </View>
  );
}

// Your money: where your money lives, one tap from Today. The money you have leads across the full width,
// the four other places sit in a 2 by 2 grid under it, each with its figure and what it means.
export default function Shortcuts({ items, title = 'Your money', sub }: { items: Shortcut[]; title?: string; sub?: string }) {
  const [w, setW] = useState(0);
  const half = w ? Math.floor((w - 10) / 2) - 0.5 : 0; // round down: a fraction of a pixel too wide wraps the second tile
  return (
    <View style={st.wrap}>
      <View style={st.titleRow}>
        <Text style={st.title} accessibilityRole="header">{title}</Text>
        {sub ? <Text style={st.sub} numberOfLines={1}>{sub}</Text> : null}
      </View>
      <View style={st.grid} onLayout={(e) => setW(e.nativeEvent.layout.width)}>
        {half > 0 && items.map((s) => <Tile key={s.key} s={s} width={s.wide ? Math.floor(w) : half} />)}
      </View>
    </View>
  );
}

const st = StyleSheet.create({
  wrap: { gap: 10 },
  titleRow: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 8, paddingHorizontal: 4 },
  title: { fontSize: Type.h3, fontFamily: Font.displayBold, color: Corpus.text },
  sub: { flexShrink: 1, fontSize: Type.small, color: Corpus.textMuted, ...tabular },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  tile: { borderRadius: 24, padding: 14, gap: 10, minHeight: 132, overflow: 'hidden' },
  art: { position: 'absolute', top: -12, right: -22, transform: [{ rotate: '8deg' }] },
  artWide: { top: -20, right: -16 },
  wide: { minHeight: 0 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingRight: 48 },
  label: { flexShrink: 1, fontSize: Type.label, fontFamily: Font.displayBold, color: Corpus.text },
  body: { flex: 1, justifyContent: 'flex-end' },
  wideBody: { flexDirection: 'row', alignItems: 'flex-end', gap: 12 },
  figure: { fontSize: Type.h2, fontFamily: Font.displayBold, color: Corpus.text, letterSpacing: -0.4, ...tabular },
  figureWide: { fontSize: Type.h1, letterSpacing: -0.6 },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  status: { flexShrink: 1, fontSize: Type.small, color: Corpus.textMuted, opacity: 0.85, ...tabular },
  statusOnly: { fontSize: Type.bodyLg, fontFamily: Font.display, color: Corpus.text },
  track: { height: 5, borderRadius: 3, backgroundColor: Corpus.cardAlt, overflow: 'hidden' },
  fill: { height: 5, borderRadius: 3 },
  split: { flexDirection: 'row', gap: 3 },
  paceTrack: { height: 6, borderRadius: 3, backgroundColor: Corpus.cardAlt, marginTop: 2 },
  paceFill: { height: 6, borderRadius: 3 },
  legend: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 12, rowGap: 4 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 5, maxWidth: '48%' },
  legendDot: { width: 8, height: 8, borderRadius: 3 },
  legendText: { fontSize: Type.small, color: Corpus.textMuted, ...tabular },
  dueRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dueText: { fontSize: Type.small, fontFamily: Font.display, color: Corpus.danger, ...tabular },
  paceTick: { position: 'absolute', top: -3, width: 2, height: 11, marginLeft: -1, borderRadius: 1, backgroundColor: Corpus.text },
  bars: { flexDirection: 'row', gap: 6, height: 58 },
  barCol: { flex: 1, alignItems: 'center', gap: 3 },
  barSlot: { flex: 1, width: '100%', justifyContent: 'flex-end' },
  barLabel: { fontSize: Type.micro, color: Corpus.textMuted },
});
