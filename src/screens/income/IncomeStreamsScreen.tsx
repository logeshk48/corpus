import BezelRing from '@/components/charts/BezelRing';
import ScreenGuide from '@/components/ScreenGuide';
import Orbits from '@/components/fx/Orbits';
import Donut from '@/components/charts/Donut';
import MonthBars, { lastMonths } from '@/components/charts/MonthBars';
import { Button, Group, GroupRow, IconChip, Screen } from '@/components/ui';
import { Chip, Corpus, PastelBright } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { useToast } from '@/context/ToastContext';
import { useEntrance } from '@/hooks/useEntrance';
import { useIncomeStreams } from '@/hooks/useIncomeStreams';
import { useTransactions } from '@/hooks/useTransactions';
import { useTween } from '@/hooks/useTween';
import { addIncomeStream } from '@/services/incomeStreams';
import type { NewIncomeStream } from '@/types/incomeStream';
import { getRange, isInRange } from '@/utils/dates';
import { formatINR } from '@/utils/format';
import { useRouter, type Href } from 'expo-router';
import { useMemo, useState } from 'react';
import { Text, View } from 'react-native';
import StreamCard, { sourceColor } from './components/StreamCard';
import GotPaidSheet from './components/GotPaidSheet';
import { logPaid } from './logPaid';
import { usualOf, type Usual } from '@/utils/incomeUsual';
import { useSettings } from '@/hooks/useSettings';
import type { IncomeStream } from '@/types/incomeStream';
import StreamSheet from './components/StreamSheet';
import { styles } from './IncomeStreamsScreen.styles';
import { haptic } from '@/utils/haptics';

export default function IncomeStreamsScreen() {
  const router = useRouter();
  const { showToast } = useToast();
  const { streams, loading: streamsLoading } = useIncomeStreams();
  const { transactions: yearTx, loading: txLoading } = useTransactions('last12Months');
  const loading = streamsLoading || txLoading;
  const [adding, setAdding] = useState(false);
  const [paying, setPaying] = useState<IncomeStream | null>(null);
  const { settings } = useSettings();
  const t = useEntrance(800, loading);

  const income = useMemo(() => yearTx.filter((x) => x.type === 'income'), [yearTx]);
  const month = getRange('month');
  const thisMonth = income.filter((x) => isInRange(x.date, month));
  const received = new Map<string, number>();
  for (const x of thisMonth) if (x.streamId) received.set(x.streamId, (received.get(x.streamId) ?? 0) + x.amount);
  const ids = new Set(streams.map((s) => s.id));
  const unlinked = thisMonth.filter((x) => !x.streamId || !ids.has(x.streamId)).reduce((a, x) => a + x.amount, 0);
  const total = thisMonth.reduce((a, x) => a + x.amount, 0);
  // Only sources that pay the same every month have an "expected" amount; the rest are compared with your usual
  const allFixed = streams.length > 0 && streams.every((s) => s.fixed && s.expectedMonthly);
  const expected = allFixed ? streams.reduce((a, s) => a + (s.expectedMonthly ?? 0), 0) : 0;
  const usual = useMemo(() => {
    const m = new Map<string, Usual>();
    for (const s of streams) m.set(s.id, usualOf(income.filter((x) => x.streamId === s.id)));
    return m;
  }, [streams, income]);
  const totalV = useTween(loading ? 0 : total);

  const bars = useMemo(() => lastMonths(6).map((m) => ({ ...m, value: income.filter((x) => isInRange(x.date, m)).reduce((a, x) => a + x.amount, 0) })), [income]);
  const past = bars.slice(0, -1).filter((b) => b.value > 0);
  const avg = past.length ? Math.round(past.reduce((a, b) => a + b.value, 0) / past.length) : 0;
  const monthName = new Date().toLocaleDateString('en-IN', { month: 'long' });
  const hp = PastelBright.butter; // the headline's paper (the band is mint)
  const target = expected || avg;
  const paidSources = streams.filter((st) => (received.get(st.id) ?? 0) > 0).length;
  const today = new Date();
  const daysIn = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
  const daysLeft = daysIn - today.getDate() + 1;
  const sorted = [...streams].sort((a, b) => (received.get(b.id) ?? 0) - (received.get(a.id) ?? 0) || (b.expectedMonthly ?? 0) - (a.expectedMonthly ?? 0));

  const colorOf = new Map(streams.map((s) => [s.id, sourceColor(streams, s.id)]));
  // this month's money by source, biggest first (no-source income goes in as its own grey slice)
  const slices = [
    ...sorted.filter((s) => (received.get(s.id) ?? 0) > 0).map((s) => ({ id: s.id, name: s.name, value: received.get(s.id) ?? 0, color: colorOf.get(s.id)! })),
    ...(unlinked > 0 ? [{ id: 'none', name: 'No source', value: unlinked, color: Chip.gray }] : []),
  ].slice(0, 5);

  const create = async (s: NewIncomeStream) => {
    try {
      await addIncomeStream(s);
      setAdding(false);
      showToast({ message: `${s.name} added` });
    } catch (e) {
      console.error('Save stream failed:', e);
      showToast({ message: 'Couldn’t save. Try again.' });
    }
  };

  return (
    <>
      <Screen title="Income" subtitle="Where your money comes from" right={streams.length > 0 ? <Button size="sm" icon="add" label="Add" onPress={() => setAdding(true)} /> : undefined}>
        {loading ? (
          <View style={{ gap: 14 }} accessibilityLabel="Loading income" accessibilityState={{ busy: true }}>
            <View style={[styles.skel, { height: 260 }]} />
            <View style={[styles.skel, { height: 160 }]} />
          </View>
        ) : (
          <>
            <ScreenGuide id="income" done={streams.length > 0 || income.length > 0} action={{ label: 'Add an income source', onPress: () => setAdding(true) }} />
            {/* the headline in the Today design: butter paper, orbit lines, the month's income like a price tag,
                three bezel rings (against usual, sources paid, month left), then the sources split and the months */}
            <View style={[styles.hero, { backgroundColor: hp.bg }]}>
              <Orbits ink={hp.fg} body={hp.icon} turn={2.35} />
              <View style={styles.heroHead}>
                <Text style={[styles.label, { color: hp.fg }]}>{monthName}</Text>
                {target > 0 && (
                  <View style={[styles.heroPill, { backgroundColor: hp.fg }]}>
                    <Ionicons name={total >= target ? 'checkmark-circle' : 'time'} size={12} color={hp.bg} />
                    <Text style={[styles.heroPillText, { color: hp.bg }]} numberOfLines={1}>{total >= target ? (expected ? 'All in' : 'Above usual') : `${formatINR(target - total)} to come`}</Text>
                  </View>
                )}
              </View>
              <View style={styles.heroFigure}>
                <Text style={[styles.heroRupee, { color: hp.fg }]}>₹</Text>
                <Text style={[styles.big, { color: hp.fg }]} numberOfLines={1}>{formatINR(Math.round(totalV)).replace('₹', '')}</Text>
                <Text style={[styles.soft, { color: hp.fg }]}>{total > 0 ? 'came in' : 'nothing in yet'}</Text>
              </View>
              {expected > 0 ? (
                <Text style={[styles.sub, { color: hp.fg }]}>{total >= expected ? `All ${formatINR(expected)} you expected has come in` : `${formatINR(expected - total)} of the ${formatINR(expected)} you expect is still to come`}</Text>
              ) : avg > 0 ? (
                <Text style={[styles.sub, { color: hp.fg }]}>
                  {total === 0 ? `A usual month brings about ${formatINR(avg)}` : total >= avg ? `${formatINR(total - avg)} more than your usual ${formatINR(avg)} a month` : `${formatINR(avg - total)} below your usual ${formatINR(avg)} so far`}
                </Text>
              ) : null}

              {/* rings only once there's something to measure; a new user gets one plain line instead */}
              {streams.length === 0 && income.length === 0 ? (
                <Text style={[styles.sub, { color: hp.fg, marginTop: 4 }]}>Add where your money comes from, like your salary, and tap Got paid when it arrives.</Text>
              ) : (
                <>
              <View style={styles.heroRings}>
                <View style={styles.heroRingCol}>
                  <BezelRing frac={target ? total / target : 0} t={t} color={hp.fg} track={hp.fg + '17'} center={target ? `${Math.round((total / target) * 100)}%` : '—'} />
                  <Text style={[styles.heroRingLabel, { color: hp.fg }]}>{expected ? 'Of expected' : 'Of usual'}</Text>
                  <Text style={[styles.heroRingSub, { color: hp.fg }]} numberOfLines={1}>{target ? formatINR(target) : 'needs a month'}</Text>
                </View>
                <View style={styles.heroRingCol}>
                  <BezelRing frac={streams.length ? paidSources / streams.length : 0} t={t} color={hp.icon} track={hp.fg + '17'} center={`${paidSources}/${streams.length}`} />
                  <Text style={[styles.heroRingLabel, { color: hp.fg }]}>Sources</Text>
                  <Text style={[styles.heroRingSub, { color: hp.fg }]}>paid this month</Text>
                </View>
                <View style={styles.heroRingCol}>
                  <BezelRing frac={daysLeft / daysIn} t={t} color={hp.fg + 'A6'} track={hp.fg + '17'} center={`${daysLeft}`} unit="days" />
                  <Text style={[styles.heroRingLabel, { color: hp.fg }]}>Month left</Text>
                  <Text style={[styles.heroRingSub, { color: hp.fg }]}>Day {today.getDate()} of {daysIn}</Text>
                </View>
              </View>
                </>
              )}
              {slices.length > 1 && (
                <View style={styles.split}>
                  <Donut data={slices} size={112} thickness={14} track={Corpus.cardAlt}>
                    <Text style={styles.donutNum}>{slices.length}</Text>
                    <Text style={styles.donutLabel}>{slices.length === 1 ? 'source' : 'sources'}</Text>
                  </Donut>
                  <View style={styles.legend}>
                    {slices.map((sl) => (
                      <View key={sl.id} style={styles.legendRow}>
                        <View style={[styles.dot, { backgroundColor: sl.color }]} />
                        <Text style={styles.legendName} numberOfLines={1}>{sl.name}</Text>
                        <Text style={styles.legendPct}>{Math.round((sl.value / total) * 100)}%</Text>
                      </View>
                    ))}
                  </View>
                </View>
              )}
              {bars.some((b) => b.value > 0) && (
                <View style={styles.chart}>
                  <MonthBars bars={bars} color={Corpus.income} target={expected || avg || undefined} targetLabel={expected ? 'Expected' : 'Your average'} appear={t} />
                </View>
              )}
            </View>

            {streams.length === 0 ? (
              <View style={styles.empty}>
                <IconChip icon="git-branch" color={Chip.green} size={44} />
                <Text style={styles.emptyTitle}>Name your income sources</Text>
                <Text style={styles.emptyText}>Add your salary, each client or your business. You’ll see what each one pays, and what is still to come this month.</Text>
                <Button label="Add the first one" icon="add" onPress={() => setAdding(true)} style={{ alignSelf: 'stretch', marginTop: 6 }} />
              </View>
            ) : (
              <View style={{ gap: 10 }}>
                <Text style={styles.section} accessibilityRole="header">Sources</Text>
                {sorted.map((s) => (
                  <StreamCard key={s.id} card color={colorOf.get(s.id)} stream={s} receivedThisMonth={received.get(s.id) ?? 0} usual={usual.get(s.id) ?? usualOf([])} onPaid={() => setPaying(s)} appear={t} onPress={() => router.push({ pathname: '/income/[id]', params: { id: s.id } })} />
                ))}
                {unlinked > 0 && (
                  <Group>
                    <GroupRow icon="help" color={Chip.gray} title="No source picked" subtitle="Income logged without a source" value={formatINR(unlinked)} valueColor={Corpus.text} onPress={() => router.push('/transactions' as Href)} />
                  </Group>
                )}
              </View>
            )}
            {streams.length > 0 && <Text style={styles.foot}>Tap “Got paid” when money comes in. Corpus learns what a usual month looks like for each source.</Text>}
          </>
        )}
      </Screen>
      {adding && <StreamSheet onClose={() => setAdding(false)} onSave={create} />}
      {paying && (
        <GotPaidSheet
          stream={paying}
          usual={usual.get(paying.id) ?? usualOf([])}
          onClose={() => setPaying(null)}
          onSave={async (amount, date, note, accountId) => {
            try {
              await logPaid(paying, amount, date, note, accountId);
              haptic.success();
              setPaying(null);
              showToast({ message: `${formatINR(amount)} from ${paying.name} added`, celebrate: true });
            } catch (e) {
              console.error(e);
              showToast({ message: 'Couldn’t save. Try again.' });
            }
          }}
        />
      )}
    </>
  );
}
