import { Tap } from '@/components/ui';
import JarMeter, { type JarEyes } from '@/components/fx/JarMeter';
import { JarTone, type JarMood } from '@/constants/theme';
import { useTween } from '@/hooks/useTween';
import { formatINR } from '@/utils/format';
import type { SafeToSpendResult } from '@/utils/safeToSpend';
import { Text, View } from 'react-native';
import { styles } from './HeroCard.styles';

// Today's hero, version 5 from the style board: the month's money is a jar you can read at a glance.
// The liquid is what's left, the dashed tick is where an even month would be. Four moods:
// on track (green), careful (amber), over (red, a sweat drop), money just came in (blue, happy eyes).
// After a few days with nothing logged the jar dozes off. Never a guilt message, just a sleepy jar.

type HeroCardProps = {
  result: SafeToSpendResult;
  days?: number[];   // what you spent each earlier day of this money month (bills left out)
  paidIn?: number;   // money that came in today or yesterday
  loading?: boolean;
  onPress: () => void;
};

const round10 = (n: number) => Math.round(n / 10) * 10;

export default function HeroCard({ result, days = [], paidIn = 0, loading, onPress }: HeroCardProps) {
  const safeV = useTween(loading || result.status === 'noData' ? 0 : Math.max(0, result.safeToday));

  if (loading || result.status === 'noData') {
    return (
      <Tap onPress={onPress} disabled={loading} scaleTo={0.985} accessibilityRole="button" style={styles.card}>
        <View style={styles.top}>
          <JarMeter level={0.04} target={0.5} mood="ok" eyes="sleepy" width={104} />
          <View style={styles.side}>
            <Text style={styles.kicker}>You can spend</Text>
            {loading ? <View style={styles.skeleton} /> : <Text style={[styles.big, { opacity: 0.4 }]}>₹ —</Text>}
          </View>
        </View>
        {!loading && <Text style={styles.line}>The jar fills with this month's money. Add your income, or set a monthly budget in Settings, and it works out what you can spend each day.</Text>}
      </Tap>
    );
  }

  const total = Math.max(1, result.available + result.spent);
  const left = Math.max(0, result.available);
  const level = left / total;
  const target = result.daysLeft / Math.max(1, result.cycleDays);
  const ahead = Math.round(left - total * target);
  const day = result.cycleDays - result.daysLeft + 1;

  // days in a row with nothing logged, today included
  let quiet = 0;
  if (result.spentToday === 0) {
    quiet = 1;
    for (let i = Math.min(days.length, day - 1) - 1; i >= 0 && !(days[i] > 0); i--) quiet++;
  }
  if (day < 3) quiet = 0;

  // The jar's rule: above the line is fine, within 5% of it is careful, below it is over pace.
  // Today's own status can only make it stricter (spent past today's amount = over).
  const slack = total * 0.05;
  const pace: JarMood = ahead < -slack ? 'over' : ahead <= slack ? 'tight' : 'ok';
  const rank = { ok: 0, tight: 1, over: 2, pay: 0 } as const;
  const today: JarMood = result.status === 'over' ? 'over' : result.status === 'tight' ? 'tight' : 'ok';
  const worst = rank[today] > rank[pace] ? today : pace;
  const mood: JarMood = paidIn > 0 && worst !== 'over' ? 'pay' : worst;
  const overToday = result.status === 'over';
  const eyes: JarEyes = mood === 'pay' ? 'happy' : mood === 'over' ? 'worried' : quiet >= 3 ? 'sleepy' : quiet === 2 ? 'half' : mood === 'tight' ? 'look' : 'calm';
  const tone = JarTone[mood];

  const chip = mood === 'pay' ? 'Money in' : mood === 'over' ? (overToday ? 'Over today' : 'Over pace') : mood === 'tight' ? 'Careful' : 'On track';
  const kicker = mood === 'pay' ? 'From now, about' : mood === 'over' ? 'Best to' : mood === 'tight' ? 'Keep it to' : 'You can spend';
  const big = mood === 'over' ? 'Pause' : formatINR(round10(mood === 'pay' ? result.dailyAllowance : safeV));
  const soft = mood === 'pay' ? 'a day.' : 'today.';

  const where = ahead >= 50 ? `so you're ${formatINR(ahead)} ahead` : ahead <= -50 ? `so you're ${formatINR(-ahead)} behind` : "and you're right on it";
  const after =
    mood === 'pay' ? `${formatINR(paidIn)} came in, so the jar filled up again.`
    : quiet >= 3 ? `Nothing logged for ${quiet} days. Add what you remember and the jar catches up.`
    : mood === 'over' ? `Skip extras today and you get ${formatINR(result.tomorrowAllowance)} a day from tomorrow.`
    : mood === 'tight' ? 'A light day today keeps the rest of the month easy.'
    : null;

  const low = round10(Math.max(0, result.safeToday) * 0.9);
  const high = round10(Math.max(0, result.safeToday) * 1.1);
  const range = mood === 'over' ? (result.safeToday > 0 ? `${formatINR(Math.round(result.safeToday))} left for today` : 'Nothing left for today')
    : result.billsDue > 0 && result.safeToday < 50 ? `${formatINR(result.billsDue)} kept for bills`
    : `${formatINR(low)} to ${formatINR(high)} is fine`;

  const label = `${chip}. ${kicker} ${big} ${soft} ${formatINR(left)} left of ${formatINR(total)} this month, ${where.replace("so you're ", '')}. ${after ?? ''}`;

  return (
    <Tap onPress={onPress} scaleTo={0.985} accessibilityRole="button" accessibilityLabel={label} accessibilityHint="Opens how today's amount is worked out" style={styles.card}>
      <View style={styles.top}>
        <JarMeter level={level} target={target} mood={mood} eyes={eyes} width={120} />
        <View style={styles.side}>
          <View style={[styles.chip, { backgroundColor: tone.chipBg }]}>
            <Text style={[styles.chipText, { color: tone.chip }]}>{chip}</Text>
          </View>
          <Text style={styles.kicker}>{kicker}</Text>
          <Text style={styles.big} numberOfLines={1} adjustsFontSizeToFit>{big}</Text>
          <Text style={styles.soft}>{soft}</Text>
        </View>
      </View>
      <Text style={styles.line}>
        The jar is this month's money. <Text style={styles.strong}>{formatINR(left)} left</Text> of {formatINR(total)}. The dashed line is where you'd be if you spent evenly, {where}.{after ? ` ${after}` : ''}
      </Text>
      <View style={styles.foot}>
        <Text style={styles.footText} numberOfLines={1}>Day {day} of {result.cycleDays}</Text>
        <Text style={styles.footText} numberOfLines={1}>{range}</Text>
        <Text style={styles.how}>How it works</Text>
      </View>
    </Tap>
  );
}
