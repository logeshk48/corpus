import { Tap } from '@/components/ui';
import { Corpus, PastelBright } from '@/constants/theme';
import { useEntrance } from '@/hooks/useEntrance';
import { useTween } from '@/hooks/useTween';
import { formatINR } from '@/utils/format';
import type { SafeToSpendResult } from '@/utils/safeToSpend';
import { Ionicons } from '@expo/vector-icons';
import { Text, View } from 'react-native';
import Svg, { Circle, Defs, Line, LinearGradient, Stop } from 'react-native-svg';
import { styles } from './HeroCard.styles';

// Today's hero, built from the reference cards: pastel paper, the amount set like a price tag,
// three separate rings with a watch-bezel finish, faint orbit lines in the corner,
// a dark status pill, and capsule pips for the last days. Precise, flat, no glow.

type Status = 'ok' | 'tight' | 'over';
const PAPER: Record<Status, keyof typeof PastelBright> = { ok: 'peach', tight: 'butter', over: 'rose' };
// Three separate rings, all in the card's own colour family. Each has a bezel of fine ticks, an arc
// that fades from soft to full along its length, and a small knob where it ends.
let ringSeq = 0;
function Ring({ frac, t, color, track, center, unit }: { frac: number; t: number; color: string; track: string; center: string; unit?: string }) {
  const S = 96, c = S / 2, w = 9, r = c - w / 2 - 8, len = 2 * Math.PI * r;
  const v = Math.min(1, Math.max(0, frac)) * t;
  const id = `ring${(ringSeq = (ringSeq + 1) % 1000)}`;
  const end = v * Math.PI * 2 - Math.PI / 2;
  const TICKS = 40;
  return (
    <View style={styles.ring}>
      <Svg width={S} height={S} aria-hidden>
        <Defs>
          <LinearGradient id={id} x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={color} stopOpacity={0.45} />
            <Stop offset="1" stopColor={color} stopOpacity={1} />
          </LinearGradient>
        </Defs>
        {Array.from({ length: TICKS }, (_, i) => {
          const a = (i / TICKS) * Math.PI * 2 - Math.PI / 2;
          const lit = i / TICKS < v;
          const major = i % 10 === 0;
          const r1 = c - (major ? 6 : 4), r2 = c - 1.5;
          return <Line key={i} x1={c + Math.cos(a) * r1} y1={c + Math.sin(a) * r1} x2={c + Math.cos(a) * r2} y2={c + Math.sin(a) * r2} stroke={color} strokeOpacity={lit ? 0.55 : 0.16} strokeWidth={major ? 1.6 : 1} strokeLinecap="round" />;
        })}
        <Circle cx={c} cy={c} r={r} fill="none" stroke={track} strokeWidth={w} />
        {v > 0.004 && <Circle cx={c} cy={c} r={r} fill="none" stroke={`url(#${id})`} strokeWidth={w} strokeLinecap="round" strokeDasharray={`${len * v} ${len}`} transform={`rotate(-90 ${c} ${c})`} />}
        {v > 0.004 && <Circle cx={c + Math.cos(end) * r} cy={c + Math.sin(end) * r} r={w / 2 + 1.5} fill={Corpus.sheen} stroke={color} strokeWidth={2.5} />}
      </Svg>
      <View style={styles.ringIn} pointerEvents="none">
        <Text style={[styles.ringValue, { color }]} numberOfLines={1}>{center}</Text>
        {unit ? <Text style={[styles.ringUnit, { color }]}>{unit}</Text> : null}
      </View>
    </View>
  );
}

// Faint orbit lines from the card's top-right corner, with one small body on the middle orbit
function Orbits({ ink, body }: { ink: string; body: string }) {
  const W = 190, H = 150;
  const a = 2.35; // where the body sits on its orbit, in radians from the corner
  return (
    <View style={styles.orbits} pointerEvents="none">
      <Svg width={W} height={H} aria-hidden>
        {[58, 96, 136, 178].map((r) => <Circle key={r} cx={W} cy={0} r={r} fill="none" stroke={ink} strokeOpacity={0.09} strokeWidth={1} />)}
        <Circle cx={W + Math.cos(a) * 96} cy={Math.sin(a) * 96} r={4.5} fill={body} />
        <Circle cx={W + Math.cos(2.9) * 136} cy={Math.sin(2.9) * 136} r={2.5} fill={ink} fillOpacity={0.35} />
      </Svg>
    </View>
  );
}

// One short line in Corpus's voice
function voice(status: Status, ahead: number, streak: number, tomorrow: number) {
  if (status === 'over') return `Tomorrow resets to ${formatINR(tomorrow)} a day.`;
  if (status === 'tight') return 'Most of today is spent. Go easy.';
  if (streak >= 3) return `${streak} days in a row under your limit.`;
  if (ahead >= 50) return `${formatINR(ahead)} ahead of an even month.`;
  return 'Spend like this and the month works out.';
}

type HeroCardProps = {
  result: SafeToSpendResult;
  days?: number[];          // what you spent each earlier day of this money month (bills left out)
  loading?: boolean;
  onPress: () => void;
};

export default function HeroCard({ result, days = [], loading, onPress }: HeroCardProps) {
  const t = useEntrance(1000, loading ? 0 : 1);
  // Counts up on arrival, then rolls from old to new whenever it changes (e.g. right after you log a spend)
  const safeV = useTween(loading || result.status === 'noData' ? 0 : result.safeToday);

  if (loading || result.status === 'noData') {
    const p = PastelBright.peach;
    return (
      <Tap onPress={onPress} disabled={loading} scaleTo={0.985} accessibilityRole="button" style={[styles.card, { backgroundColor: p.bg }]}>
        <Text style={[styles.kicker, { color: p.fg }]}>Today you can spend</Text>
        {loading ? <View style={[styles.skeleton, { backgroundColor: p.fg + '1A' }]} /> : <Text style={[styles.amount, { color: p.fg, opacity: 0.5 }]}>₹ —</Text>}
        {!loading && <Text style={[styles.voice, { color: p.fg }]}>Add this month's income, or set a monthly budget in Settings, and Corpus works out what you can spend each day.</Text>}
      </Tap>
    );
  }

  const status = result.status as Status;
  const p = PastelBright[PAPER[status]];
  const over = result.safeToday < 0;
  // A single precise figure reads as a spending target, so show a comfortable range
  const low = Math.max(0, Math.floor((safeV * 0.9) / 10) * 10);
  const high = Math.ceil((safeV * 1.1) / 10) * 10;
  const asRange = !over && result.safeToday >= 50;
  const amount = asRange ? `${formatINR(low)}–${formatINR(high).replace('₹', '')}` : formatINR(Math.round(Math.abs(safeV)));

  const total = Math.max(1, result.available + result.spent);
  const moneyLeft = Math.min(1, Math.max(0, result.available / total));
  const monthLeft = result.daysLeft / Math.max(1, result.cycleDays);
  const ahead = Math.round(result.available - (total * result.daysLeft) / Math.max(1, result.cycleDays));
  const day = result.cycleDays - result.daysLeft + 1;

  // days under the daily amount (bills don't count, they're planned)
  const past = Array.from({ length: Math.max(0, day - 1) }, (_, i) => (days[i] ?? 0) <= result.dailyAllowance);
  let streak = 0;
  for (let i = past.length - 1; i >= 0 && past[i]; i--) streak++;
  const line = voice(status, ahead, streak, result.tomorrowAllowance);
  // seven pips: the last few days, today, then days ahead
  const shown = past.slice(-6);
  const pips = [...shown.map((w) => (w ? 'win' : 'over')), 'today', ...Array(Math.max(0, 6 - shown.length)).fill('ahead')] as ('win' | 'over' | 'today' | 'ahead')[];
  const pill = status === 'ok' ? (ahead >= 50 ? `${formatINR(ahead)} ahead` : 'On track') : status === 'tight' ? 'Go easy' : 'Over today';

  const todayFrac = result.dailyAllowance > 0 ? result.spentToday / result.dailyAllowance : 0;
  const rings = [
    { k: 'money', frac: moneyLeft, color: p.fg, center: `${Math.round(moneyLeft * 100)}%`, label: 'Money left', value: formatINR(Math.max(0, Math.round(result.available))) },
    { k: 'month', frac: monthLeft, color: p.icon, center: `${result.daysLeft}`, unit: 'days', label: 'Month left', value: `${result.daysLeft} of ${result.cycleDays} days` },
    { k: 'today', frac: todayFrac, color: p.fg + 'A6', center: `${Math.round(Math.min(todayFrac, 9.99) * 100)}%`, label: 'Used today', value: `${formatINR(result.spentToday)} of ${formatINR(result.dailyAllowance)}` },
  ];
  const ink = { color: p.fg };

  return (
    <Tap onPress={onPress} scaleTo={0.985} accessibilityRole="button" accessibilityLabel={`${pill}. ${over ? 'Over today by' : 'You can spend about'} ${amount} today. ${line}`} style={[styles.card, { backgroundColor: p.bg }]}>
      <Orbits ink={p.fg} body={p.icon} />
      <View style={styles.head}>
        <Text style={[styles.kicker, ink]}>{over ? 'Over today by' : 'Today you can spend'}</Text>
        <View style={[styles.pill, { backgroundColor: p.fg }]}>
          <Ionicons name={status === 'ok' ? 'trending-up' : 'alert-circle'} size={12} color={p.bg} />
          <Text style={[styles.pillText, { color: p.bg }]}>{pill}</Text>
        </View>
      </View>
      {/* the range set like a price tag: a small rupee sign, the two numbers, a soft serif "to" between them */}
      <View style={styles.figure}>
        <Text style={[styles.rupee, ink, over && { color: Corpus.danger }]}>₹</Text>
        <Text style={[styles.num, ink, over && { color: Corpus.danger }]} numberOfLines={1}>{(asRange ? formatINR(low) : formatINR(Math.round(Math.abs(safeV)))).replace('₹', '')}</Text>
        {asRange && <Text style={[styles.to, ink]}>to</Text>}
        {asRange && <Text style={[styles.num, ink]} numberOfLines={1}>{formatINR(high).replace('₹', '')}</Text>}
      </View>
      <Text style={[styles.voice, ink]}>{line}</Text>

      <View style={styles.middle}>
        {rings.map((r) => (
          <View key={r.k} style={styles.ringCol} accessible accessibilityLabel={`${r.label}: ${r.value}`}>
            <Ring frac={r.frac} t={t} color={r.color} track={p.fg + '17'} center={r.center} unit={r.unit} />
            <Text style={[styles.ringLabel, ink]}>{r.label}</Text>
            <Text style={[styles.ringSub, ink]} numberOfLines={1}>{r.value}</Text>
          </View>
        ))}
      </View>

      <View style={[styles.foot, { borderTopColor: p.fg + '1F' }]}>
        <View style={styles.pips}>
          {pips.map((x, i) => (
            <View key={i} style={[
              styles.pip,
              x === 'win' && { backgroundColor: p.fg },
              x === 'over' && { backgroundColor: p.icon },
              x === 'today' && [styles.pipToday, { backgroundColor: p.fg }],
              x === 'ahead' && { backgroundColor: p.fg + '1F' },
            ]} />
          ))}
        </View>
        <Text style={[styles.footText, ink]} numberOfLines={1}>
          {result.billsDue > 0 ? `${formatINR(result.billsDue)} kept for bills` : `Day ${day} of ${result.cycleDays}`}
        </Text>
      </View>
    </Tap>
  );
}
