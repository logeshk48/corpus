import { Tap } from '@/components/ui';
import { Corpus, PastelBright } from '@/constants/theme';
import { useEntrance } from '@/hooks/useEntrance';
import { useTween } from '@/hooks/useTween';
import { formatINR } from '@/utils/format';
import type { SafeToSpendResult } from '@/utils/safeToSpend';
import { Ionicons } from '@expo/vector-icons';
import { Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { styles } from './HeroCard.styles';

// Today's hero, built from the reference cards: bright pastel paper, the big number up top,
// two concentric rings (money left outside, month left inside) with key rows beside them,
// a dark status pill, and pips for the last days: filled when you stayed under your daily amount.

type Status = 'ok' | 'tight' | 'over';
const PAPER: Record<Status, keyof typeof PastelBright> = { ok: 'peach', tight: 'butter', over: 'rose' };
// Three separate rings, all in the card's own colour family: deep ink, the bright tone, and a soft ink.
function Ring({ frac, t, color, track, center, unit }: { frac: number; t: number; color: string; track: string; center: string; unit?: string }) {
  const S = 92, c = S / 2, w = 10, r = c - w / 2 - 1, len = 2 * Math.PI * r;
  const v = Math.min(1, Math.max(0, frac)) * t;
  return (
    <View style={styles.ring}>
      <Svg width={S} height={S} aria-hidden>
        <Circle cx={c} cy={c} r={r} fill="none" stroke={track} strokeWidth={w} />
        {v > 0.004 && <Circle cx={c} cy={c} r={r} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={`${len * v} ${len}`} transform={`rotate(-90 ${c} ${c})`} />}
      </Svg>
      <View style={styles.ringIn} pointerEvents="none">
        <Text style={[styles.ringValue, { color }]} numberOfLines={1}>{center}</Text>
        {unit ? <Text style={[styles.ringUnit, { color }]}>{unit}</Text> : null}
      </View>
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
              x === 'today' && [styles.pipToday, { borderColor: p.fg }],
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
