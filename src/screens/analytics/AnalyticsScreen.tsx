import AreaTrend from '@/components/charts/AreaTrend';
import ScreenGuide from '@/components/ScreenGuide';
import { useJourneyVisit } from '@/hooks/useJourneyVisit';
import BezelRing from '@/components/charts/BezelRing';
import Orbits from '@/components/fx/Orbits';
import { useEntrance } from '@/hooks/useEntrance';
import YearHeatmap from '@/components/charts/YearHeatmap';
import PaperBand, { paper } from '@/components/fx/PaperBand';
import { TAB_BAR_SPACE } from '@/components/GlassTabBar';
import { IconChip, Odometer, PillTabs, Segmented, Tap } from '@/components/ui';
import { CategoryChip, Chip, Corpus, Font, Pastel, PastelBright, tabular, Type } from '@/constants/theme';
import { useIncomeStreams } from '@/hooks/useIncomeStreams';
import { useSettings } from '@/hooks/useSettings';
import { useTransactions } from '@/hooks/useTransactions';
import { useVaults } from '@/hooks/useVaults';
import TransactionRow from '@/screens/home/components/TransactionRow';
import {
  byCategory, cashFlow, categoryTotals, change, dailyAverage, dailySpending, incomeBySource, insights,
  monthLabel, monthlyTrend, monthTotals, shiftMonth, topExpenses, ym,
} from '@/utils/analytics';
import { formatINR } from '@/utils/format';
import { monthName, monthReport, monthShareText } from '@/utils/monthReport';
import { shareText } from '@/utils/shareText';
import { useToast } from '@/context/ToastContext';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter, type Href } from 'expo-router';
import { Children, isValidElement, useEffect, useRef, useState, type ReactNode } from 'react';
import { Animated as RNAnimated, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import CalendarHeatmap from './components/CalendarHeatmap';
import CashFlowBar from './components/CashFlowBar';
import CategoryBars from './components/CategoryBars';
import Receipt from './components/Receipt';
import WrappedPromo from './components/WrappedPromo';
import DailyChart from './components/DailyChart';
import IncomeSources from './components/IncomeSources';
import { Movers, Pace, Rates, SmallDots, Weekdays } from './components/InsightWidgets';
import { categoryMovers, monthPace, smallSpends, weekdayPattern } from '@/utils/insightsMore';

const MONTHS_BACK = 5; // the last 6 months
const short = (k: string) => monthLabel(k, 'short').split(' ')[0];

function Card({ title, meta, children }: { title: string; meta?: string; children: ReactNode }) {
  return (
    <View style={s.card}>
      <View style={s.cardHead}>
        <Text style={s.cardTitle}>{title}</Text>
        {!!meta && <Text style={s.meta}>{meta}</Text>}
      </View>
      {children}
    </View>
  );
}

// Insights: your month as a short story. The headline and where it went first, then what stands out,
// then the detail. Each card says its takeaway in words; the chart backs it up.
export default function AnalyticsScreen() {
  useJourneyVisit('insights');
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const scrollY = useRef(new RNAnimated.Value(0)).current;
  const { transactions, loading } = useTransactions('last12Months');
  const { entries: jarEntries } = useVaults();
  const { streams } = useIncomeStreams();
  const { settings } = useSettings();
  const [dailyView, setDailyView] = useState<'bars' | 'calendar'>('bars');
  type Tab = 'overview' | 'spending' | 'income' | 'trends';
  const [tab, setTab] = useState<Tab>('overview');
  const { showToast } = useToast();
  const shareMonth = () => shareText(monthShareText(monthReport({ tx: transactions, investments: [], month, budget: settings.monthlyBudget })), (m) => showToast({ message: m }));
  const pills = useRef<ScrollView>(null);
  const current = ym(new Date());
  const params = useLocalSearchParams<{ month?: string }>();
  const [month, setMonth] = useState(params.month && /^\d{4}-\d{2}$/.test(params.month) ? params.month : current);
  useEffect(() => { if (params.month && /^\d{4}-\d{2}$/.test(params.month)) setMonth(params.month); }, [params.month]);

  const isCurrent = month === current;
  const totals = monthTotals(transactions, month);
  const prevKey = shiftMonth(month, -1);
  const today = new Date().getDate();
  // While a month is in progress, compare with the same days of last month
  const prev = monthTotals(transactions, prevKey, isCurrent ? today : undefined);
  const vs = isCurrent ? `${short(prevKey)} 1 to ${today}` : short(prevKey);
  const categories = byCategory(transactions, month);
  const days = dailySpending(transactions, month);
  const avg = dailyAverage(days);
  const trend = monthlyTrend(transactions, current, MONTHS_BACK + 1);
  const notes = insights(transactions, month);
  const prevCategories = categoryTotals(transactions, prevKey, isCurrent ? today : undefined);
  const flow = cashFlow(transactions, jarEntries, month);
  const biggest = topExpenses(transactions, month, 5);
  const sources = incomeBySource(transactions, month, streams);
  const empty = totals.income === 0 && totals.spent === 0;
  const d = change(totals.spent, prev.spent);

  const pct = (sh: number) => `${Math.round(sh * (sh <= 1 ? 100 : 1))}%`;
  const hp = PastelBright.mint; // the headline card's paper (the band is sky, the story card under it lilac)
  const ringT = useEntrance(900, loading ? 0 : 1);

  const pace = monthPace(transactions, month, settings.monthlyBudget);
  const week = weekdayPattern(transactions);
  const small = smallSpends(transactions, month);
  const movers = categoryMovers(transactions, month);
  const rates = trend.map((t) => ({ key: t.key, label: short(t.key), rate: t.income > 0 ? Math.round(((t.income - t.spent) / t.income) * 100) : null, on: t.key === month, income: t.income, spent: t.spent }));
  const kept = rates.filter((r) => r.rate != null);
  const avgRate = kept.length ? Math.round(kept.reduce((a, r) => a + (r.rate ?? 0), 0) / kept.length) : null;

  const sections: ReactNode[] = [];
  const at: Record<string, Tab> = { wrapped: 'overview', pace: 'overview', notes: 'overview', flow: 'overview', cats: 'spending', daily: 'spending', week: 'spending', small: 'spending', big: 'spending', src: 'income', rates: 'income', heat: 'trends', trend: 'trends', movers: 'trends' };
  // the story of a finished month: any past month you open, or last month during the first 10 days
  const storyKey = !isCurrent ? month : today <= 10 ? shiftMonth(month, -1) : null;
  if (storyKey && !empty) sections.push(
    <WrappedPromo key="wrapped" month={monthLabel(storyKey, 'long').split(' ')[0]} onPress={() => router.push(`/wrapped?month=${storyKey}` as Href)} />,
  );
  if (!empty && totals.spent > 0) sections.push(
    <Card key="pace" title="Where the month is heading" meta={pace.isCurrent ? `Day ${pace.day} of ${pace.days}` : undefined}><Pace p={pace} daily={days.map((x) => x.amount)} /></Card>,
  );
  if (!empty && notes.length > 0) sections.push(
    <View key="notes" style={{ gap: 10 }}>
      <Text style={[s.cardTitle, { paddingHorizontal: 4 }]}>What stands out</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} snapToInterval={262} decelerationRate="fast" contentContainerStyle={{ gap: 10, paddingRight: 16 }}>
        {notes.map((n, i) => {
          const t = [Pastel.butter, Pastel.rose, Pastel.mint, Pastel.lilac, Pastel.peach][i % 5];
          return (
            <View key={n} style={[s.note, { backgroundColor: t.bg }]}>
              <View style={[s.noteIcon, { backgroundColor: t.icon }]}><Ionicons name={(['bulb', 'flash', 'trending-up', 'eye', 'star'][i % 5]) as keyof typeof Ionicons.glyphMap} size={18} color={Corpus.sheen} /></View>
              <Text style={[s.noteText, { color: t.fg }]}>{n}</Text>
            </View>
          );
        })}
      </ScrollView>
    </View>,
  );
  if (!empty && categories.length > 0) sections.push(
    <Receipt key="cats" title="Where it went" meta={isCurrent ? `1 to ${today} ${short(month)}. Tap a line` : `All of ${short(month)}. Tap a line`} total={totals.spent}>
      <CategoryBars data={categories} tx={transactions} monthKey={month} previous={prevCategories} previousLabel={vs} budgets={settings.categoryBudgets}
        onOpen={(id) => router.push(`/category/${id}?month=${month}` as Href)} />
    </Receipt>,
  );
  if (!empty && totals.spent > 0) sections.push(
    <Card key="daily" title="Day by day" meta={`About ${formatINR(Math.round(avg))} a day`}>
      <Segmented options={[{ value: 'bars', label: 'Bars' }, { value: 'calendar', label: 'Calendar' }] as const} value={dailyView} onChange={setDailyView} />
      <Animated.View key={dailyView} entering={FadeIn.duration(220)}>
        {dailyView === 'bars' ? <DailyChart points={days} average={avg} monthKey={month} budget={settings.monthlyBudget} /> : <CalendarHeatmap points={days} monthKey={month} />}
      </Animated.View>
    </Card>,
  );
  if (week.avg.some((v) => v > 0)) sections.push(
    <Card key="week" title="Your week" meta="Last 3 months. Tap a day"><Weekdays w={week} /></Card>,
  );
  if (!empty && small.count >= 5) sections.push(
    <Card key="small" title="Small spends add up" meta="Tap a dot">
      <SmallDots key={month} list={small.list} total={small.total} under={small.under} share={totals.spent ? Math.round((small.total / totals.spent) * 100) : 0} />
    </Card>,
  );
  if (!empty && flow.income > 0) sections.push(
    <Card key="flow" title="Where your income went" meta={`${formatINR(flow.income)} in`}><CashFlowBar flow={flow} /></Card>,
  );
  if (!empty && biggest.length > 0) sections.push(
    <Card key="big" title="Biggest spends" meta={totals.spent > 0 ? `${Math.round((biggest.reduce((a, t) => a + t.amount, 0) / totals.spent) * 100)}% of the month` : undefined}>
      {biggest.map((t) => <TransactionRow key={t.id} tx={t} onPress={() => router.push({ pathname: '/edit/[id]', params: { id: t.id } })} />)}
    </Card>,
  );
  if (!empty && sources.length > 0) sections.push(
    <Card key="src" title="Where your income came from" meta={formatINR(totals.income)}><IncomeSources data={sources} /></Card>,
  );
  if (kept.length > 0) sections.push(
    <Card key="rates" title="How much you kept" meta={avgRate != null ? `Usually ${avgRate}%` : undefined}>
      <Rates months={rates} onPick={setMonth} />
      <Text style={s.meta}>Share of what came in that you did not spend. 20% or more is a healthy month.</Text>
    </Card>,
  );
  const sel = trend.find((t) => t.key === month);
  if (!empty) sections.push(<YearHeatmap key="heat" tx={transactions} budget={settings.monthlyBudget} />);
  sections.push(
    <Card key="trend" title="Last 6 months" meta={sel ? `${short(month)}: ${formatINR(sel.income)} in, ${formatINR(sel.spent)} spent` : undefined}>
      <View style={s.legend}>
        <View style={[s.swatch, { backgroundColor: Corpus.income }]} /><Text style={s.meta}>Came in</Text>
        <View style={[s.swatch, { backgroundColor: Chip.orange, marginLeft: 12 }]} /><Text style={s.meta}>Spent</Text>
      </View>
      <AreaTrend data={trend.map((t) => ({ key: t.key, label: short(t.key), a: t.income, b: t.spent }))} selected={month} onSelect={setMonth} />
    </Card>,
  );
  if (!empty) sections.push(
    <Card key="movers" title="Against your usual" meta={isCurrent ? `Days 1 to ${today}` : 'Whole month'}>
      <Movers m={movers} onOpen={(id) => router.push(`/category/${id}?month=${month}` as Href)} />
      <Text style={s.meta}>Compared with the average of the 3 months before, over the same days.</Text>
    </Card>,
  );
  const shown = Children.toArray(sections).filter(isValidElement).filter((el) => at[String(el.key).replace(/^\.\$/, '')] === tab);

  return (
    <View style={s.root}>
      <PaperBand color={Chip.indigo} height={insets.top + 140} scrollY={scrollY} icon="bar-chart" />
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        {/* a plain ScrollView keeps the sticky tabs working; the band just follows the offset */}
        <ScrollView onScroll={(e) => scrollY.setValue(e.nativeEvent.contentOffset.y)} scrollEventThrottle={16}
          contentContainerStyle={[s.content, { paddingBottom: TAB_BAR_SPACE + insets.bottom + 20 }]} showsVerticalScrollIndicator={false} stickyHeaderIndices={empty ? undefined : [3]}>
          <View style={s.head}>
            <Text style={[s.heading, { color: paper(Chip.indigo).fg }]} accessibilityRole="header">Insights</Text>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <Tap onPress={() => router.push((month === current ? '/wrapped' : `/wrapped?month=${month}`) as Href)} style={s.glassBtn} accessibilityRole="button" accessibilityLabel="Play Month Wrapped">
                <Ionicons name="play" size={14} color={Corpus.text} />
                <Text style={s.glassText}>Wrapped</Text>
              </Tap>
              <Tap onPress={() => router.push('/reports' as Href)} style={s.glassBtn} accessibilityRole="button">
                <Ionicons name="document-text-outline" size={16} color={Corpus.text} />
                <Text style={s.glassText}>Year</Text>
              </Tap>
            </View>
          </View>

          {/* months as pills: tap to jump */}
          <ScrollView ref={pills} horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }} onContentSizeChange={() => pills.current?.scrollToEnd({ animated: false })}>
            {trend.map((t) => {
              const on = t.key === month;
              return (
                <Tap key={t.key} onPress={() => setMonth(t.key)} style={[s.mPill, on && s.mPillOn]} accessibilityRole="tab" accessibilityState={{ selected: on }}>
                  <Text style={[s.mText, on && { color: Corpus.onGold }]}>{t.key === current ? 'This month' : short(t.key)}</Text>
                </Tap>
              );
            })}
          </ScrollView>

          {/* the headline, in the same design as Today: mint paper with orbit lines, the amount like a price tag,
              a dark pill with the change, three bezel rings for the biggest categories, and the readings */}
          <Animated.View key={month} entering={FadeInDown.duration(320)} style={[s.hero, { backgroundColor: hp.bg }]}>
            <Orbits ink={hp.fg} body={hp.icon} turn={2.6} />
            {loading ? <View style={{ height: 160 }} /> : empty ? (
              <View style={{ alignItems: 'center', gap: 8, paddingVertical: 20 }}>
                <IconChip icon="bar-chart" color={hp.icon} size={48} />
                <Text style={[s.cardTitle, { color: hp.fg }]}>Nothing logged in {monthLabel(month, 'short')}</Text>
                <Text style={[s.meta, { textAlign: 'center', color: hp.fg }]}>Add what you spend and what comes in, and your month shows up here.</Text>
              </View>
            ) : (
              <>
                <View style={s.heroHead}>
                  <Text style={[s.lead, { color: hp.fg }]}>You spent</Text>
                  {d !== null && (
                    <View style={[s.delta, { backgroundColor: hp.fg }]}>
                      <Ionicons name={d > 0 ? 'arrow-up' : d < 0 ? 'arrow-down' : 'remove'} size={12} color={hp.bg} />
                      <Text style={[s.deltaText, { color: hp.bg }]} numberOfLines={1}>{d === 0 ? `Same as ${vs}` : Math.abs(d) > 200 ? `${formatINR(Math.abs(totals.spent - prev.spent))} ${d > 0 ? 'more' : 'less'}` : `${Math.abs(d)}% ${d > 0 ? 'more' : 'less'}`}</Text>
                    </View>
                  )}
                </View>
                <View style={s.figure}>
                  <Text style={[s.rupee, { color: hp.fg }]}>₹</Text>
                  <Odometer value={formatINR(Math.round(totals.spent)).replace('₹', '')} style={StyleSheet.flatten([s.big, { color: hp.fg }])} lineHeight={48} />
                  <Text style={[s.soft, { color: hp.fg }]}>{isCurrent ? 'so far' : `in ${monthLabel(month, 'long').split(' ')[0]}`}</Text>
                </View>
                <Text style={[s.heroLine, { color: hp.fg }]}>{d === null || d === 0 ? `${categories.length} categor${categories.length === 1 ? 'y' : 'ies'} this month.` : `${d > 0 ? 'More' : 'Less'} than ${vs} by this point.`}</Text>

                {categories.length > 0 && (
                  <View style={s.ringsRow}>
                    {categories.slice(0, 3).map((c, i) => {
                      const color = [hp.fg, hp.icon, hp.fg + 'A6'][i];
                      return (
                        <Tap key={c.id} onPress={() => router.push(`/category/${c.id}?month=${month}` as Href)} style={s.ringCol} accessibilityRole="button" accessibilityLabel={`${c.label}: ${formatINR(Math.round(c.amount))}, ${pct(c.share)} of spending`}>
                          <BezelRing frac={c.share} t={ringT} color={color} track={hp.fg + '17'} center={pct(c.share)} />
                          <Text style={[s.ringLabel, { color: hp.fg }]} numberOfLines={1}>{c.label}</Text>
                          <Text style={[s.ringSub, { color: hp.fg }]} numberOfLines={1}>{formatINR(Math.round(c.amount))}</Text>
                        </Tap>
                      );
                    })}
                  </View>
                )}

                <View style={[s.strip, { borderTopColor: hp.fg + '1F' }]}>
                  <View style={s.stat}><Text style={[s.meta, { color: hp.fg }]}>Came in</Text><Text style={[s.statNum, { color: hp.fg }]}>{formatINR(totals.income)}</Text></View>
                  <View style={[s.stat, s.ruled, { borderLeftColor: hp.fg + '1F' }]}>
                    <Text style={[s.meta, { color: hp.fg }]}>Kept</Text>
                    <Text style={[s.statNum, { color: totals.saved < 0 ? Corpus.danger : hp.fg }]}>{totals.saved < 0 ? '−' : ''}{formatINR(Math.abs(totals.saved))}</Text>
                  </View>
                  <View style={[s.stat, s.ruled, { borderLeftColor: hp.fg + '1F' }]}>
                    <Text style={[s.meta, { color: hp.fg }]}>Of income</Text>
                    <Text style={[s.statNum, { color: hp.fg }]}>{totals.savingsRate !== null ? `${totals.savingsRate}%` : 'None'}</Text>
                  </View>
                </View>
              </>
            )}
          </Animated.View>

          {!empty && (
            <View style={s.tabsWrap}>
              <PillTabs tabs={[{ value: 'overview', label: 'Overview', icon: 'sparkles', color: Chip.indigo }, { value: 'spending', label: 'Spending', icon: 'cart', color: Chip.orange }, { value: 'income', label: 'Income', icon: 'arrow-down-circle', color: Chip.green }, { value: 'trends', label: 'Trends', icon: 'analytics', color: Chip.teal }]} value={tab} onChange={setTab} />
            </View>
          )}

          <ScreenGuide id="insights" />
          {(empty ? Children.toArray(sections).filter(isValidElement).filter((el) => String(el.key).includes('trend')) : shown).map((el, i) => (
            <Animated.View key={`${month}-${tab}-${el.key}`} entering={FadeInDown.delay(60 + i * 60).duration(300)}>{el}</Animated.View>
          ))}
          {/* the month as a short message for a partner or parent: showing someone is what keeps a budget going */}
          {!empty && tab === 'overview' && (
            <Tap onPress={shareMonth} scaleTo={0.98} style={s.share} accessibilityRole="button" accessibilityHint="Sends a short summary of the month to someone you choose">
              <Ionicons name="share-social-outline" size={18} color={Corpus.text} />
              <Text style={s.shareText}>Share {monthName(month)} with family</Text>
            </Tap>
          )}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const s = StyleSheet.create({
  share: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, minHeight: 48, borderRadius: 24, borderWidth: 1, borderColor: Corpus.border, backgroundColor: Corpus.card },
  shareText: { fontSize: Type.label, fontFamily: Font.display, color: Corpus.text },
  root: { flex: 1, backgroundColor: Corpus.bg },
  aura: { position: 'absolute', top: 0, left: 0, right: 0, height: 440 },
  content: { paddingHorizontal: 16, paddingTop: 6, gap: 16, maxWidth: 640, width: '100%', alignSelf: 'center' },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  heading: { fontSize: Type.h1 + 4, fontFamily: Font.displayBold, color: Corpus.text, letterSpacing: -0.6 },
  glassBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 40, paddingHorizontal: 14, borderRadius: 20, backgroundColor: Corpus.glass, borderWidth: 0.5, borderColor: Corpus.glassEdge },
  glassText: { fontSize: Type.body, fontFamily: Font.display, color: Corpus.text },
  mPill: { minHeight: 36, paddingHorizontal: 16, borderRadius: 18, backgroundColor: Corpus.card, justifyContent: 'center', borderWidth: 1, borderColor: Corpus.border },
  mPillOn: { backgroundColor: Corpus.gold, borderColor: Corpus.gold },
  mText: { fontSize: Type.body, fontFamily: Font.display, color: Corpus.text },
  card: { backgroundColor: Corpus.card, borderRadius: 24, padding: 18, gap: 12, borderWidth: StyleSheet.hairlineWidth, borderColor: Corpus.border },
  hero: { overflow: 'hidden', borderRadius: 28, padding: 18 },
  heroHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  figure: { flexDirection: 'row', alignItems: 'baseline', gap: 6, marginTop: 6 },
  rupee: { fontSize: Type.h2, fontFamily: Font.display, opacity: 0.7, marginRight: -3 },
  heroLine: { fontSize: Type.bodyLg, opacity: 0.85, marginTop: 2 },
  ringsRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 14 },
  ringCol: { flex: 1, alignItems: 'center', gap: 1 },
  ringLabel: { fontSize: Type.small, opacity: 0.75, marginTop: 4 },
  ringSub: { fontSize: Type.body, fontFamily: Font.displayBold, ...tabular },
  lead: { fontSize: Type.label, fontFamily: Font.display, color: Corpus.text },
  soft: { fontSize: Type.h2, fontFamily: Font.serif, color: Corpus.text, opacity: 0.75 },
  big: { fontSize: Type.hero, fontFamily: Font.displayBold, color: Corpus.text, letterSpacing: -1.2, ...tabular },
  delta: { flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999 },
  deltaText: { fontSize: Type.small, fontFamily: Font.display, ...tabular },
  donutLabel: { fontSize: Type.micro, color: Corpus.textMuted },
  dot: { width: 10, height: 10, borderRadius: 5 },
  strip: { flexDirection: 'row', paddingTop: 12, marginTop: 14, borderTopWidth: 1, borderTopColor: Corpus.border },
  stat: { flex: 1, gap: 2 },
  ruled: { borderLeftWidth: 1, borderLeftColor: Corpus.border, paddingLeft: 12 },
  statNum: { fontSize: Type.title, fontFamily: Font.displayBold, color: Corpus.text, ...tabular },
  cardHead: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 8 },
  cardTitle: { fontSize: Type.title, fontFamily: Font.displayBold, color: Corpus.text, letterSpacing: -0.2 },
  meta: { fontSize: Type.small, color: Corpus.textMuted, ...tabular },
  note: { width: 252, minHeight: 120, backgroundColor: Corpus.card, borderRadius: 22, padding: 16, gap: 10 },
  noteIcon: { width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  noteText: { fontSize: Type.bodyLg, color: Corpus.text, lineHeight: 20, fontFamily: Font.display },
  legend: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  swatch: { width: 14, height: 4, borderRadius: 2 },
  tabsWrap: { backgroundColor: Corpus.bg, paddingVertical: 6, marginVertical: -6 },
});
