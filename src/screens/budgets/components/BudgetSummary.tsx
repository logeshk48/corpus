import BezelRing from '@/components/charts/BezelRing';
import Orbits from '@/components/fx/Orbits';
import { Tap } from '@/components/ui';
import { Corpus, PastelBright } from '@/constants/theme';
import { useEntrance } from '@/hooks/useEntrance';
import { useTween } from '@/hooks/useTween';
import { monthProgress, perDayLeft, spendingPace } from '@/utils/budgets';
import { daysLeftInMonth } from '@/utils/dates';
import { formatINR } from '@/utils/format';
import { Ionicons } from '@expo/vector-icons';
import { Text, View } from 'react-native';
import { styles } from './BudgetSummary.styles';

const PACE = {
  onTrack: { label: 'On track', icon: 'checkmark-circle' },
  fast: { label: 'Spending fast', icon: 'speedometer' },
  over: { label: 'Over budget', icon: 'alert-circle' },
} as const;

const month = () => new Date().toLocaleDateString('en-IN', { month: 'long' });

// The month at a glance, in the Today design: lilac paper with orbit lines, what's left like a price tag,
// three bezel rings (budget used, month left, limits on track), what that means a day, and the monthly budget.
export default function BudgetSummary({ spent, limit, monthly, limitsOk, limitsCount, onEditMonthly }: {
  spent: number; limit: number | null; monthly?: number; limitsOk: number; limitsCount: number; onEditMonthly: () => void;
}) {
  const t = useEntrance(900);
  const spentV = useTween(spent);
  const p = PastelBright.lilac;
  const ink = { color: p.fg };
  const pace = limit ? spendingPace(spent, limit) : null;
  const ui = pace ? PACE[pace] : null;
  const remaining = limit ? limit - spent : 0;
  const evenNow = limit ? Math.round(limit * monthProgress()) : 0;
  const now = new Date();
  const days = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const left = daysLeftInMonth();
  const usedFrac = limit ? spent / limit : 0;
  const usedColor = pace === 'over' ? Corpus.danger : pace === 'fast' ? Corpus.warning : p.fg;

  return (
    <View style={[styles.card, { backgroundColor: p.bg }]}>
      <Orbits ink={p.fg} body={p.icon} turn={2.5} />
      <View style={styles.head}>
        <Text style={[styles.label, ink]}>{month()} budget</Text>
        {ui && (
          <View style={[styles.pill, { backgroundColor: pace === 'over' ? Corpus.danger : pace === 'fast' ? Corpus.warning : p.fg }]}>
            <Ionicons name={ui.icon} size={12} color={pace === 'onTrack' ? p.bg : Corpus.onGold} />
            <Text style={[styles.pillText, { color: pace === 'onTrack' ? p.bg : Corpus.onGold }]}>{ui.label}</Text>
          </View>
        )}
      </View>

      <View style={styles.figure}>
        <Text style={[styles.rupee, ink, remaining < 0 && { color: Corpus.danger }]}>₹</Text>
        <Text style={[styles.big, ink, remaining < 0 && { color: Corpus.danger }]} numberOfLines={1}>
          {formatINR(Math.abs(Math.round(limit ? limit - spentV : spentV))).replace('₹', '')}
        </Text>
        <Text style={[styles.soft, ink]}>{!limit ? 'spent so far' : remaining >= 0 ? 'left' : 'over'}</Text>
      </View>
      {limit ? <Text style={[styles.of, ink]}>{formatINR(Math.round(spent))} spent of {formatINR(limit)}{monthly ? '' : ' across your limits'}</Text> : <Text style={[styles.of, ink]}>Set a monthly budget to see what's left each day.</Text>}

      {limit ? (
        <>
          <View style={styles.rings}>
            <View style={styles.ringCol}>
              <BezelRing frac={Math.min(1, usedFrac)} t={t} color={usedColor} track={p.fg + '17'} center={`${Math.round(usedFrac * 100)}%`} />
              <Text style={[styles.ringLabel, ink]}>Used</Text>
              <Text style={[styles.ringSub, ink]} numberOfLines={1}>{formatINR(Math.round(spent))}</Text>
            </View>
            <View style={styles.ringCol}>
              <BezelRing frac={left / days} t={t} color={p.icon} track={p.fg + '17'} center={`${left}`} unit="days" />
              <Text style={[styles.ringLabel, ink]}>Month left</Text>
              <Text style={[styles.ringSub, ink]}>Day {now.getDate()} of {days}</Text>
            </View>
            <View style={styles.ringCol}>
              <BezelRing frac={limitsCount ? limitsOk / limitsCount : 0} t={t} color={p.fg + 'A6'} track={p.fg + '17'} center={limitsCount ? `${limitsOk}/${limitsCount}` : '—'} />
              <Text style={[styles.ringLabel, ink]}>Limits</Text>
              <Text style={[styles.ringSub, ink]}>{limitsCount ? 'on track' : 'none set'}</Text>
            </View>
          </View>

          <View style={[styles.strip, { borderTopColor: p.fg + '1F' }]}>
            <View style={styles.stat}>
              <Text style={[styles.statLabel, ink]}>{remaining >= 0 ? 'A day from here' : 'Over by'}</Text>
              <Text style={[styles.statValue, ink, remaining < 0 && { color: Corpus.danger }]} numberOfLines={1}>{formatINR(remaining >= 0 ? Math.floor(perDayLeft(remaining)) : Math.abs(remaining))}</Text>
            </View>
            <View style={[styles.rule, { backgroundColor: p.fg + '1F' }]} />
            <View style={styles.stat}>
              <Text style={[styles.statLabel, ink]}>Even pace by today</Text>
              <Text style={[styles.statValue, ink]} numberOfLines={1}>{formatINR(evenNow)}</Text>
            </View>
          </View>
        </>
      ) : null}

      <Tap onPress={onEditMonthly} style={[styles.monthly, { backgroundColor: p.fg + '12' }]} accessibilityRole="button" scaleTo={0.98}>
        <Ionicons name="wallet-outline" size={16} color={p.fg} />
        <Text style={[styles.monthlyLabel, ink]}>Monthly budget</Text>
        <Text style={[styles.monthlyValue, ink]}>{monthly ? formatINR(monthly) : 'Not set'}</Text>
        <Text style={[styles.monthlyAction, ink]}>{monthly ? 'Change' : 'Set'}</Text>
      </Tap>
    </View>
  );
}
