import Jarvy, { type JarvyMood } from '@/components/fx/Jarvy';
import Shine from '@/components/fx/Shine';
import { Tap } from '@/components/ui';
import { useEntrance } from '@/hooks/useEntrance';
import { useTween } from '@/hooks/useTween';
import { Corpus, Font, Type } from '@/constants/theme';
import { formatINR } from '@/utils/format';
import type { SafeToSpendResult } from '@/utils/safeToSpend';
import { Ionicons } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';

const APressable = Animated.createAnimatedComponent(Pressable);
import { styles } from './HeroCard.styles';

const STATUS_COLOR = {
  ok: Corpus.gold,
  tight: Corpus.warning,
  over: Corpus.danger,
};
const MONEY_COLOR = { ok: Corpus.income, tight: Corpus.warning, over: Corpus.danger };

// The month as a strip of small wins: one box per day of your money month. A day you stayed under
// your daily amount fills green, a day you went over fills amber, today is outlined, days ahead are empty.
// The boxes light up one by one when the card arrives.
type DayMark = 'win' | 'over' | 'none';
function DayStrip({ days, today, marks, t }: { days: number; today: number; marks: DayMark[]; t: number }) {
  const lit = Math.floor(t * Math.max(0, today - 1));
  return (
    <View style={styles.strip} accessible accessibilityLabel={`Day ${today} of ${days}. ${marks.filter((m) => m === 'win').length} days under your daily amount, ${marks.filter((m) => m === 'over').length} over`}>
      {Array.from({ length: days }, (_, i) => {
        const now = i === today - 1;
        const m = i < lit ? marks[i] ?? 'none' : 'none';
        return <View key={i} style={[styles.day, m === 'win' && styles.dayWin, m === 'over' && styles.dayOver, now && styles.dayNow]} />;
      })}
    </View>
  );
}

// One short line in Corpus's voice: hype when it's going well, a gentle roast when it isn't
function voice(status: 'ok' | 'tight' | 'over', ahead: number, streak: number, tomorrow: number) {
  if (status === 'over') return `Oops, today got away. Tomorrow resets to ${formatINR(tomorrow)} a day.`;
  if (status === 'tight') return 'Easy now. Most of today\'s money is spoken for.';
  if (streak >= 3) return `${streak} days in a row under your limit. Keep the streak.`;
  if (ahead >= 50) return `Look at you, ${formatINR(ahead)} ahead of plan.`;
  return 'Steady. Spend like this and the month works out.';
}

// The amount has the card's width, so a long range ("₹1,230–1,510") gets a smaller size instead of being cut off
const amountSize = (a: string) => (a.length <= 7 ? Type.entry : a.length <= 9 ? Type.amount : Type.h1);


// The card sits on a solid edge in the status colour and sinks into it under your finger,
// like pressing a real button. No blur, no glow: a flat, hard edge.
const EDGE = 6;
function Press({ onPress, edge, label, children }: { onPress: () => void; edge: string; label: string; children: React.ReactNode }) {
  const reduce = useReducedMotion();
  const y = useSharedValue(0);
  const sink = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }] }));
  return (
    <View style={styles.wrap}>
      <View style={[styles.edge, { backgroundColor: edge }]} />
      <APressable
        onPress={onPress}
        onPressIn={() => { if (!reduce) y.value = withTiming(EDGE - 1, { duration: 70 }); }}
        onPressOut={() => { y.value = withSpring(0, { damping: 14, stiffness: 320 }); }}
        accessibilityRole="button"
        accessibilityLabel={label}
        style={[styles.card, styles.cardCol, sink]}
      >
        {children}
      </APressable>
    </View>
  );
}

const PILL = {
  ok: { text: 'On track', bg: Corpus.incomeTint, fg: Corpus.income },
  tight: { text: 'Go easy', bg: Corpus.warningTint, fg: Corpus.warning },
  over: { text: 'Over today', bg: Corpus.dangerTint, fg: Corpus.danger },
};

type HeroCardProps = {
  result: SafeToSpendResult;
  days?: number[];          // what you spent each earlier day of this money month (bills left out)
  loading?: boolean;
  onPress: () => void;
};

export default function HeroCard({ result, days = [], loading, onPress }: HeroCardProps) {
  const t = useEntrance(900, loading ? 0 : 1);
  // Counts up on arrival, then rolls from old to new whenever it changes (e.g. right after you log a spend)
  const safeV = useTween(loading || result.status === 'noData' ? 0 : result.safeToday);
  if (loading) {
    return (
      <View style={[styles.card, styles.cardCol]} accessibilityLabel="Working out what you can spend today" accessibilityState={{ busy: true }}>
        <View style={styles.top}>
          <View style={styles.left}>
            <Text style={styles.label}>Safe to spend today</Text>
            <View style={styles.skeleton} />
            <View style={[styles.skeleton, styles.skeletonSm]} />
          </View>
        </View>
        <DayStrip days={31} today={0} marks={[]} t={0} />
      </View>
    );
  }

  if (result.status === 'noData') {
    return (
      <Tap onPress={onPress} scaleTo={0.985} accessibilityRole="button" style={[styles.card, styles.cardCol]}>
        <View style={styles.top}>
          <View style={styles.left}>
            <Text style={styles.label}>Safe to spend today</Text>
            <Text style={[styles.amount, { color: Corpus.textFaint }]}>₹ —</Text>
          </View>
        </View>
        <DayStrip days={new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).getDate()} today={new Date().getDate()} marks={[]} t={0} />
        <Text style={styles.emptyText}>
          Add this month's income (or set a monthly budget in Settings) and Corpus will tell you
          exactly how much you can spend each day.
        </Text>
        <View style={styles.how}>
          <Text style={styles.howText}>How does it work?</Text>
          <Ionicons name="chevron-forward" size={13} color={Corpus.gold} />
        </View>
      </Tap>
    );
  }

  const color = STATUS_COLOR[result.status];
  const over = result.safeToday < 0;
  // A single precise figure reads as a spending target, so show a comfortable range
  const low = Math.max(0, Math.floor((safeV * 0.9) / 10) * 10);
  const high = Math.ceil((safeV * 1.1) / 10) * 10;
  const asRange = !over && result.safeToday >= 50;
  const label = over ? "Over today's limit by" : asRange ? 'Today you can spend about' : 'Safe to spend today';
  const amount = asRange ? `${formatINR(low)}–${formatINR(high).replace('₹', '')}` : formatINR(Math.round(Math.abs(safeV)));

  let context = `${formatINR(result.dailyAllowance)} a day for the next ${result.daysLeft} day${result.daysLeft === 1 ? '' : 's'}`;
  if (result.available < 0) context = `You've used ${formatINR(-result.available)} more than this month allows`;
  else if (result.status === 'tight') context = `Most of today's ${formatINR(result.dailyAllowance)} is used. Go easy`;
  else if (over) context = `From tomorrow it's ${formatINR(result.tomorrowAllowance)} a day`;

  const used = result.income + (result.monthlyBudget ?? 0) > 0 ? Math.min(1, Math.max(0, 1 - Math.max(result.available, 0) / Math.max(1, result.available + result.spent))) : 0;

  // How far ahead of an even month you are: money left now against what would be left if every day cost the same
  const total = Math.max(1, result.available + result.spent);
  const evenLeft = (total * result.daysLeft) / Math.max(1, result.cycleDays);
  const ahead = Math.round(result.available - evenLeft);
  const day = result.cycleDays - result.daysLeft + 1;
  const mood: JarvyMood = result.status === 'over' ? 'worried' : result.status === 'tight' ? 'look' : ahead > total * 0.08 ? 'happy' : 'calm';
  const chip = result.status === 'ok'
    ? (ahead >= 50 ? `On track, ${formatINR(ahead)} ahead` : 'On track')
    : result.status === 'tight' ? (ahead < 0 ? `Go easy, ${formatINR(-ahead)} behind` : 'Go easy') : 'Over today';
  const third = result.billsDue > 0 ? { label: 'Kept for bills', value: formatINR(result.billsDue) }
    : result.plansDue > 0 ? { label: 'Kept for jars', value: formatINR(result.plansDue) }
    : { label: 'Spent today', value: formatINR(result.spentToday) };

  const keyColor = MONEY_COLOR[result.status];
  // each earlier day: under or over the daily amount (bills don't count, they're planned)
  const marks: DayMark[] = Array.from({ length: Math.max(0, day - 1) }, (_, i) => ((days[i] ?? 0) <= result.dailyAllowance ? 'win' : 'over'));
  const wins = marks.filter((m) => m === 'win').length;
  let streak = 0;
  for (let i = marks.length - 1; i >= 0 && marks[i] === 'win'; i--) streak++;
  const line = voice(result.status, ahead, streak, result.tomorrowAllowance);
  return (
    <Press onPress={onPress} edge={keyColor} label={`${chip}. ${over ? 'Over today by' : 'You can spend'} ${amount} today. ${line}`}>
      <Shine />
      <View style={styles.headRow}>
        <View style={[styles.pill, { backgroundColor: PILL[result.status].bg }]}>
          <View style={[styles.liveDot, { backgroundColor: PILL[result.status].fg }]} />
          <Text style={[styles.pillText, { color: PILL[result.status].fg }]}>{chip}</Text>
        </View>
        <Jarvy mood={mood} level={1 - used} color={keyColor} size={34} />
      </View>

      <View style={styles.big}>
        <Text style={styles.label}>{over ? 'Over today by' : 'Today, about'}</Text>
        <View style={styles.amountRow}>
          <Text style={[styles.amount, { color: over ? Corpus.danger : Corpus.text, fontSize: amountSize(amount) }]} numberOfLines={1} adjustsFontSizeToFit>{amount}</Text>
          {!over && <Text style={styles.soft}>to spend</Text>}
        </View>
        <Text style={styles.voice}>{line}</Text>
      </View>

      <DayStrip days={result.cycleDays} today={day} marks={marks} t={t} />
      <View style={styles.legend}>
        <View style={[styles.key, styles.dayWin]} /><Text style={styles.legendText}>{wins} under</Text>
        {marks.length - wins > 0 && <><View style={[styles.key, styles.dayOver]} /><Text style={styles.legendText}>{marks.length - wins} over</Text></>}
        <View style={[styles.key, styles.keyNow]} /><Text style={styles.legendText}>Day {day} of {result.cycleDays}</Text>
        <View style={{ flex: 1 }} />
        <Ionicons name="information-circle-outline" size={16} color={Corpus.textMuted} />
      </View>

      <View style={styles.stats}>
        <View style={styles.stat}><Text style={styles.statLabel}>Left this month</Text><Text style={styles.statValue}>{formatINR(Math.max(0, Math.round(result.available)))}</Text></View>
        <View style={[styles.stat, styles.statRule]}><Text style={styles.statLabel}>A day from here</Text><Text style={styles.statValue}>{formatINR(result.dailyAllowance)}</Text></View>
        <View style={[styles.stat, styles.statRule]}><Text style={styles.statLabel}>{third.label}</Text><Text style={styles.statValue}>{third.value}</Text></View>
      </View>

      {(result.limitedByBudget || result.plansPaused.length > 0) && (
        <Text style={styles.note}>
          {[
            result.limitedByBudget ? 'Set by your monthly budget, lower than your income' : '',
            result.plansPaused.length === 1 ? `${result.plansPaused[0].name} plan paused this month` : result.plansPaused.length > 1 ? `${result.plansPaused.length} jar plans paused this month` : '',
          ].filter(Boolean).join('. ')}
        </Text>
      )}
    </Press>
  );
}
