import { Chip, Corpus } from '@/constants/theme';
import { loggingStreak } from '@/utils/streak';
import { Group, GroupRow, IconChip, Tap } from '@/components/ui';
import { useSettings } from '@/hooks/useSettings';
import { useIncomeStreams } from '@/hooks/useIncomeStreams';
import { useTransactions } from '@/hooks/useTransactions';
import { useVaults } from '@/hooks/useVaults';
import { useBills } from '@/hooks/useBills';
import { useIous } from '@/hooks/useIous';
import { useAccounts } from '@/hooks/useAccounts';
import { accountBalances, accountTotals, cardReminders, nextCardDue, verifiedAgo } from '@/utils/accounts';
import { loanStatus } from '@/utils/loan';
import { moneyHealth } from '@/utils/moneyHealth';
import { monthPlan, monthVerdict, type PlanItem } from '@/utils/monthPlan';
import { useAssets } from '@/hooks/useAssets';
import { useGoldRate } from '@/hooks/useGoldRate';
import { useInvestments } from '@/hooks/useInvestments';
import { netWorthItems, netWorthTotals } from '@/utils/netWorth';
import { scoreInputs } from '@/utils/wealthInputs';
import { wealthScore } from '@/utils/wealthScore';
import DebtPlanCard, { debtNeedsYou } from './components/DebtPlanCard';
import { debtPlanSummary, planStart } from '@/utils/debtPlan';
import { saveCategoryBudgets, saveSettings } from '@/services/settings';
import { byPerson, totals } from '@/utils/iou';
import { chainNudges } from '@/utils/debts';
import { actionable, moneyReminders } from '@/utils/debtReminders';
import MoneyReminders from './components/MoneyReminders';
import UpcomingBills from './components/UpcomingBills';
import PulseStrip, { PULSE_COLORS } from './components/PulseStrip';
import YourNumbers, { fmtDelta, JarVisual, Meter, NetWorthLine, ScoreRing, Versus, type NumberCard } from './components/YourNumbers';
import { byCategory, monthLabel, monthTotals, shiftMonth, ym as ymKey } from '@/utils/analytics';
import { MonthSentence, monthBits } from './components/MonthSentence';
import ChallengeCard from '@/screens/challenges/ChallengeCard';
import ChallengeInvite from '@/screens/challenges/ChallengeInvite';
import { dailyLimitFor, evaluate } from '@/utils/challenges';
import { savedOf } from '@/types/vault';
import BillAlerts from './components/BillAlerts';
import PayBillSheet from '@/screens/bills/components/PayBillSheet';
import { addBill, deleteBill, logBillForThisMonth, skipBillThisMonth, restoreBillState, undoBillPayment } from '@/services/bills';
import InsightsCard, { type Insight } from './components/InsightsCard';
import MonthReportCard from './components/MonthReportCard';
import { lastMonthKey, monthReport } from '@/utils/monthReport';
import { findCategory } from '@/constants/categories';
import { subscriptionRadar } from '@/utils/subscriptions';
import { findings } from '@/utils/insights';
import { addVault, deleteVault } from '@/services/vaults';
import { VAULT_COLORS, VAULT_ICONS } from '@/types/vault';
import { futureValue } from '@/utils/returns';
import { useToast } from '@/context/ToastContext';
import type { Bill } from '@/types/bill';
import { overallBudget } from '@/utils/budgets';
import { computeSafeToSpend, cycleBounds } from '@/utils/safeToSpend';
import { nextSip, sipInvested, sipsDueBefore, sipReminders } from '@/utils/sip';
import { catchUp } from '@/utils/catchUp';
import { addTransactionNow, deleteTransaction, restoreTransaction, updateTransaction } from '@/services/transactions';
import Shortcuts, { AccountSplit, MiniBars, PaceBar, TwoSide, type Shortcut } from './components/Shortcuts';
import { compactINR } from '@/utils/format';
import CatchUpCard from './components/CatchUpCard';
import JourneyPopup from './components/JourneyPopup';
import { journeyState } from '@/utils/journey';
import BillsCard, { type BillLine } from './components/BillsCard';
import { dueThisMonth, isEmi, openDue, isFinished, isPaidThisMonth, isSkippedThisMonth, unpaidThisMonth } from '@/utils/bills';
import { useCallback, useEffect, useRef, useState } from 'react';
import WeekCard, { weekSpend } from './components/WeekCard';
import { upcomingBills as billsAhead } from '@/utils/bills';
import { billsNeedingAttention } from '@/utils/bills';
import SafeToSpendSheet from './components/SafeToSpendSheet';
import PaperBand, { paper } from '@/components/fx/PaperBand';
import AffordSheet from './components/AffordSheet';
import { monthlyFlow } from '@/utils/afford';
import { upcomingBills } from '@/utils/moneyHealth';
import { getRange, isInRange } from '@/utils/dates';
import { formatINR } from '@/utils/format';
import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, Animated, Platform, Pressable, Text, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Link, useFocusEffect, useLocalSearchParams, useRouter, type Href } from 'expo-router';
import { pendingSms } from '@/services/bankSms';
import HeroCard from './components/HeroCard';
import HomeHeader from './components/HomeHeader';
import TransactionRow from './components/TransactionRow';
import { styles } from './HomeScreen.styles';

const compactBlur = Platform.OS === 'web' ? ({ backdropFilter: 'blur(20px) saturate(180%)' } as object) : null;

export default function HomeScreen() {
  const router = useRouter();
  const { transactions, loading, error } = useTransactions('month');
  const { settings, loading: settingsLoading } = useSettings();
  const { streams: incomeStreams } = useIncomeStreams();
  const { vaults, total: jarsTotal, loading: jarsLoading, entries: jarEntries } = useVaults();
  const { ious } = useIous();
  const { accounts } = useAccounts();
  // balances come from check-ins; tagged entries since then (rare) still count
  const accList = accountBalances(accounts, transactions);
  const accStale = accList.some((a) => verifiedAgo(a).stale);
  const iouTotals = totals(byPerson(ious));
  const repayNudge = chainNudges(ious)[0];
  const { bills } = useBills();
  const { investments } = useInvestments();
  const cyc = cycleBounds(new Date(), settings.cycleStartDay);
  const sipThisCycle = sipInvested(investments, cyc.start) + sipsDueBefore(investments, cyc.end);
  const upcomingSips = investments.flatMap((h) => { const n = nextSip(h); return n ? [{ key: h.id, name: h.name, amount: n.amount, date: n.date }] : []; });
  const accTotals = accountTotals(accList);
  const health = accounts.length ? moneyHealth(accTotals.have, accTotals.cardDues, bills, transactions) : null;
  const shortAlert = health?.short
    ? [{ id: 'short', iouId: '', when: new Date(), title: `${formatINR(-health.free)} short for bills and card dues`, body: `You have ${formatINR(health.have)}, but ${formatINR(health.billsDue + health.cardDues)} is due in the next 30 days`, urgency: 'soon' as const }]
    : [];
  // Debt plan (Day 6): progress, monthly "did you pay the extra?", cleared celebrations
  const debtPlan = debtPlanSummary({ ious, bills, accounts: accList, plan: settings.debtPlan, cycleStartDay: settings.cycleStartDay });
  const dp = settings.debtPlan ?? { strategy: 'avalanche' as const, extra: 0 };
  useEffect(() => {
    // start measuring progress the first time you have debts and a plan
    if (!settingsLoading && debtPlan.list.length && !dp.startedAt) saveSettings({ debtPlan: { ...dp, ...planStart(debtPlan.list) } }).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settingsLoading, debtPlan.list.length, dp.startedAt]);
  const answerExtra = (a: 'paid' | 'skipped') =>
    saveSettings({ debtPlan: { ...dp, log: { ...(dp.log ?? {}), [debtPlan.cycleKey]: a } } }).then(() =>
      showToast({ message: a === 'paid' ? (debtPlan.streak + 1 > 1 ? `Paid extra ${debtPlan.streak + 1} months in a row` : 'Extra paid. Plan on track') : 'Skipped this month' })
    );
  const seenCleared = (ids: string[]) => saveSettings({ debtPlan: { ...dp, seenCleared: [...(dp.seenCleared ?? []), ...ids] } }).catch(() => {});
  const reminders = actionable([...shortAlert, ...sipReminders(investments), ...moneyReminders(ious), ...cardReminders(accList)]);
  const [showSafe, setShowSafe] = useState(false);
  const [showAfford, setShowAfford] = useState(false);
  const scrollY = useRef(new Animated.Value(0)).current;
  const insets = useSafeAreaInsets();
  // Bank SMS waiting to be logged (Android)
  const [smsWaiting, setSmsWaiting] = useState(0);
  useFocusEffect(useCallback(() => { setSmsWaiting(pendingSms().length); }, []));
  const { showToast } = useToast();
  const [paying, setPaying] = useState<Bill | null>(null);

  const payBill = async (bill: Bill, amount: number, paidOn: Date) => {
    try {
      await logBillForThisMonth(bill, amount, new Date(), paidOn);
      setPaying(null);
      showToast({ message: `${bill.name} ${formatINR(amount)} recorded`, actionLabel: 'Undo', onAction: () => undoBillPayment(bill) });
    } catch (e) {
      console.error('Pay bill failed:', e);
      showToast({ message: 'Could not record the payment. Try again.' });
    }
  };
  const skipBill = async (bill: Bill) => {
    try {
      await skipBillThisMonth(bill);
      setPaying(null);
      showToast({ message: `${bill.name} skipped`, actionLabel: 'Undo', onAction: () => restoreBillState(bill) });
    } catch (e) {
      console.error('Skip bill failed:', e);
      showToast({ message: 'Could not skip. Try again.' });
    }
  };

  // The heart of Corpus: how much can I safely spend today?
  const { transactions: yearTx, loading: yearLoading } = useTransactions('last12Months');
  const streak = loggingStreak(yearTx);

  // Smart detection (Day 7): things Corpus noticed, each with a one-tap action
  const dismissed = settings.dismissedInsights ?? [];
  const subs = subscriptionRadar(bills, yearTx, dismissed);
  const dismiss = (key: string) => saveSettings({ dismissedInsights: [...dismissed, key] }).catch(() => {});
  const thisYm = `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}`;
  const insights: Insight[] = findings({ tx: yearTx, bills, dismissed, budgets: settings.categoryBudgets, cycleStartDay: settings.cycleStartDay }).map((f): Insight => {
    if (f.kind === 'leak') {
      const l = f.l;
      const half = Math.round(l.monthly / 2);
      const grows = Math.round(futureValue(0, half, 12, 120) / 1000) * 1000;
      return {
        key: l.key,
        icon: 'water-outline',
        tone: 'gold',
        title: `${l.name}: ${formatINR(l.yearly)} a year`,
        body: `${formatINR(l.avg)} each, ${l.perWeek} times a week. That’s ${formatINR(l.monthly)} a month. Half as often saves ${formatINR(half * 12)} a year, or about ${formatINR(grows)} in 10 years if invested.`,
        yes: {
          label: `Save ${formatINR(half)}/month in a jar`,
          run: async () => {
            const by = new Date(new Date().getFullYear() + 1, new Date().getMonth(), 1);
            const id = await addVault({
              name: `Saved on ${l.name}`, icon: VAULT_ICONS.includes('leaf') ? 'leaf' : VAULT_ICONS[0], color: VAULT_COLORS[2] ?? VAULT_COLORS[0], kind: 'savings',
              goal: half * 12, targetDate: `${by.getFullYear()}-${String(by.getMonth() + 1).padStart(2, '0')}`,
            });
            showToast({ message: `Jar “Saved on ${l.name}” started: ${formatINR(half)} a month`, actionLabel: 'Undo', onAction: () => deleteVault(id) });
          },
        },
        no: { label: 'Worth it', run: async () => dismiss(l.key) },
      };
    }
    if (f.kind === 'payday') {
      const { s: sal, suggest } = f;
      const th = (d: number) => `${d}${d === 1 || d === 21 ? 'st' : d === 2 || d === 22 ? 'nd' : d === 3 || d === 23 ? 'rd' : 'th'}`;
      return {
        key: `pay:${suggest}`,
        icon: 'calendar-outline',
        tone: 'gold',
        title: `Your salary comes around the ${th(sal.day)}`,
        body: `${formatINR(sal.amount)} on about the ${th(sal.day)}, ${sal.months} months running. Your money month starts on the ${th(settings.cycleStartDay ?? 1)} now, so safe-to-spend splits your salary across two months. Start it on pay day${sal.day >= 29 ? ' (the 1st, since your pay lands at month end)' : ''} and your daily amount matches the money you actually have.`,
        yes: {
          label: `Start my month on the ${th(suggest)}`,
          run: async () => {
            const before = settings.cycleStartDay;
            await saveSettings({ cycleStartDay: suggest });
            showToast({ message: `Your month now starts on the ${th(suggest)}`, actionLabel: 'Undo', onAction: () => saveSettings({ cycleStartDay: before ?? 1 }) });
          },
        },
        no: { label: 'Keep as is', run: async () => dismiss(`pay:${suggest}`) },
      };
    }
    if (f.kind === 'late') {
      const { s: sal } = f;
      const key = `late:${new Date().getFullYear()}-${new Date().getMonth() + 1}`;
      return {
        key,
        icon: 'cash-outline',
        tone: 'warn',
        title: `Salary not logged yet this month`,
        body: `It usually comes around the ${sal.day}${sal.day === 1 ? 'st' : sal.day === 2 ? 'nd' : sal.day === 3 ? 'rd' : 'th'} (${formatINR(sal.amount)}), ${sal.lateBy} days ago. If it came, log it. Until then, safe to spend stays careful.`,
        yes: {
          label: `Log ${formatINR(sal.amount)} salary`,
          run: async () => {
            const id = addTransactionNow({ type: 'income', amount: sal.amount, category: sal.category, ...(sal.streamId ? { streamId: sal.streamId } : {}), note: sal.note || 'Salary', date: new Date().toISOString() });
            showToast({ message: `${formatINR(sal.amount)} salary logged`, actionLabel: 'Undo', onAction: () => deleteTransaction(id) });
          },
        },
        no: { label: 'Not yet', run: async () => dismiss(key) },
      };
    }
    if (f.kind === 'big') {
      const { t, usual, times, typo } = f.b;
      const label = findCategory('expense', t.category)?.label ?? 'Expense';
      const when = new Date(t.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
      return {
        key: f.b.key,
        icon: typo ? 'alert-circle-outline' : 'trending-up-outline',
        tone: 'warn',
        title: typo ? `${formatINR(t.amount)} on ${t.note || label}. Extra zero?` : `${formatINR(t.amount)} on ${t.note || label}`,
        body: typo
          ? `On ${when}. You usually spend about ${formatINR(usual)} on ${label.toLowerCase()}. Did you mean ${formatINR(typo)}?`
          : `On ${when}, ${times}× your usual ${label.toLowerCase()} spend of ${formatINR(usual)}. Check the amount is right.`,
        yes: typo
          ? {
              label: `Change to ${formatINR(typo)}`,
              run: async () => {
                await updateTransaction(t.id, { amount: typo });
                showToast({ message: `Changed to ${formatINR(typo)}`, actionLabel: 'Undo', onAction: () => updateTransaction(t.id, { amount: t.amount }) });
              },
            }
          : { label: 'Edit it', run: async () => router.push(`/edit/${t.id}` as Href) },
        no: { label: 'It’s right', run: async () => dismiss(f.b.key) },
      };
    }
    if (f.kind === 'hot') {
      const h = f.h;
      const label = findCategory('expense', h.category)?.label ?? h.category;
      const limit = Math.max(500, Math.round(h.usual / 100) * 100);
      return {
        key: h.key,
        icon: 'flame-outline',
        tone: 'warn',
        title: `${label} is running high this month`,
        body:
          `${formatINR(h.spent)} so far, against about ${formatINR(h.usualByNow)} by now. This pace ends near ${formatINR(h.projected)}, ${formatINR(h.projected - h.usual)} over your usual.` +
          (h.spent >= h.usual
            ? ` That’s a usual month’s ${label.toLowerCase()} already, with ${h.daysLeft} days left.`
            : ` ${h.daysLeft} days left: about ${formatINR(Math.round((h.usual - h.spent) / h.daysLeft))} a day keeps it at your usual.`),
        yes: h.budget
          ? { label: `See ${label}`, run: async () => router.push(`/category/${h.category}` as Href) }
          : {
              label: `Set a ${formatINR(limit)} limit`,
              run: async () => {
                await saveCategoryBudgets({ ...(settings.categoryBudgets ?? {}), [h.category]: limit });
                showToast({ message: `${label} limit set to ${formatINR(limit)} a month` });
              },
            },
        no: { label: 'Fine this month', run: async () => dismiss(h.key) },
      };
    }
    if (f.kind === 'duplicate') {
      const { keep, drop } = f.d;
      const when = new Date(drop.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
      const label = findCategory(drop.type, drop.category)?.label ?? 'Entry';
      return {
        key: f.d.key,
        icon: 'copy-outline',
        tone: 'danger',
        title: `${formatINR(drop.amount)} ${drop.note || label} logged twice?`,
        body:
          f.d.reason === 'bill'
            ? `Corpus already logged your “${keep.note || label}” bill on ${new Date(keep.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}, and you added it again on ${when}. Counting it twice makes your spending look ${formatINR(drop.amount)} higher.`
            : `Two identical ${drop.type === 'income' ? 'incomes' : 'expenses'} on ${when}, ${f.d.minutes <= 1 ? 'within a minute' : `${f.d.minutes} minutes apart`}. Usually a double tap.`,
        yes: {
          label: 'Delete the extra one',
          run: async () => {
            const { id, ...rest } = drop;
            await deleteTransaction(id);
            showToast({ message: 'Extra entry deleted', actionLabel: 'Undo', onAction: () => restoreTransaction(id, rest) });
          },
        },
        no: { label: 'Both are real', run: async () => dismiss(f.d.key) },
      };
    }
    const r = f.r;
    const nth = r.day === 1 || r.day === 21 || r.day === 31 ? 'st' : r.day === 2 || r.day === 22 ? 'nd' : r.day === 3 || r.day === 23 ? 'rd' : 'th';
    return {
      key: r.key,
      icon: 'repeat-outline',
      tone: r.increase ? 'warn' : 'gold',
      title: `${r.name}: ${r.variable ? 'about ' : ''}${formatINR(r.amount)} a month`,
      body:
        `Paid ${r.months} months in a row, around the ${r.day}${nth}. That’s ${formatINR(r.yearly)} a year.` +
        (r.increase ? ` Up ${formatINR(r.increase)} recently. Still worth it?` : '') +
        ' Make it a bill and Corpus logs it for you, keeps the money aside in safe-to-spend, and reminds you before it’s due.',
      yes: {
        label: 'Make it a bill',
        run: async () => {
          const id = await addBill({
            name: r.name, amount: r.amount, category: r.category, dayOfMonth: Math.min(31, Math.max(1, r.day)), active: true,
            startMonth: thisYm, frequency: 'monthly', ...(r.variable ? { variable: true } : {}),
            ...(r.paidThisMonth ? { lastLoggedMonth: thisYm } : {}), // already paid this month → don't log it again
          });
          showToast({ message: `${r.name} is now a bill`, actionLabel: 'Undo', onAction: () => deleteBill(id) });
        },
      },
      no: { label: r.increase ? 'Keep, not a bill' : 'Not a bill', run: async () => dismiss(r.key) },
    };
  });
  const behind = catchUp(yearTx);

  const safe = computeSafeToSpend({
    monthTransactions: transactions,
    jars: vaults,
    monthlyBudget: settings.monthlyBudget,
    billsDue: unpaidThisMonth(bills),
    setAside: settings.setAside,
    investing: sipThisCycle,
    cycleStartDay: settings.cycleStartDay,
  });

  // What you spent each day of this money month so far, bills left out (they're planned, not daily spending)
  const { start: cycleStart } = cycleBounds(new Date(), settings.cycleStartDay ?? 1);
  const dayTotals: number[] = [];
  for (const t of transactions) {
    if (t.type !== 'expense' || t.category === 'bills' || t.recurringId) continue;
    const d = new Date(t.date);
    const i = Math.floor((new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() - cycleStart.getTime()) / 86_400_000);
    if (i >= 0) dayTotals[i] = (dayTotals[i] ?? 0) + t.amount;
  }
  const spentByDay = Array.from({ length: dayTotals.length }, (_, i) => dayTotals[i] ?? 0);
  // Money that came in today or yesterday: the jar fills back up and looks happy for a day
  const paidIn = transactions
    .filter((t) => t.type === 'income' && Date.now() - new Date(t.date).getTime() < 2 * 86_400_000)
    .reduce((sum, t) => sum + t.amount, 0);

  // Real budgets: overall month + the 3 categories closest to their limit
  const overall = overallBudget(transactions, settings.monthlyBudget);

  const income = transactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const spent = transactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  // Today is always inside this month, so filter the month's list — no extra query
  const todayRange = getRange('today');
  const spentToday = transactions
    .filter((t) => t.type === 'expense' && isInRange(t.date, todayRange))
    .reduce((sum, t) => sum + t.amount, 0);

  const recent = transactions.slice(0, 5);

  const accHave = accountTotals(accList).have;
  const { assets, snapshots: nwSnaps } = useAssets();
  // First week of the month: last month's report (until you close it)
  const lmKey = lastMonthKey();
  const mReport = monthReport({ tx: yearTx, investments, month: lmKey, budget: settings.monthlyBudget, netWorth: nwSnaps, scoreLog: settings.scoreLog });
  const mPlan = monthPlan({
    r: mReport, tx: yearTx, monthlyBudget: settings.monthlyBudget, categoryBudgets: settings.categoryBudgets,
    dailyReminderOn: !!settings.notify?.daily, hasSip: investments.some((i) => !!i.sip),
    idleCash: accounts.length ? moneyHealth(accTotals.have, accTotals.cardDues, bills, yearTx).idle : 0,
    hasEmergencyJar: vaults.some((v) => v.kind === 'emergency'),
  });
  const actPlan = async (p: PlanItem) => {
    const a = p.act;
    if (a.kind === 'route') return router.push(a.href as Href);
    if (a.kind === 'catBudget') await saveCategoryBudgets({ ...(settings.categoryBudgets ?? {}), [a.category]: a.limit });
    if (a.kind === 'budget') await saveSettings({ monthlyBudget: a.amount });
    if (a.kind === 'notify') await saveSettings({ notify: { ...(settings.notify ?? {}), daily: true } });
    showToast({ message: 'Saved' });
  };
  const { review } = useLocalSearchParams<{ review?: string }>();
  const showMonth = mReport.hasData && (review === '1' || (new Date().getDate() <= 7 && !(settings.dismissedInsights ?? []).includes(`mreport:${lmKey}`)));
  // Jar plans too big for this month's income: paused, and shown as a card you can act on
  const pausedPlans = safe.status === 'noData' ? [] : safe.plansPaused.map((pp) => ({ ...pp, jar: vaults.find((v) => v.name === pp.name) })).filter((x) => x.jar);
  // Time-sensitive things you can act on, gathered under one "Needs you" heading right below the actions
  const needsCount = billsNeedingAttention(bills, 3).slice(0, 3).length + (smsWaiting > 0 ? 1 : 0) + (behind ? 1 : 0) + (showMonth ? 1 : 0) + (reminders.length > 0 ? 1 : 0) + pausedPlans.length + (debtNeedsYou(debtPlan) ? 1 : 0);
  const gold = useGoldRate();
  const nwItems = netWorthItems({ accounts: accList, ious, bills, assets, investments, goldRate: gold.rate ? { rate: gold.rate, mode: gold.mode } : null });
  const nwTotals = netWorthTotals(nwItems);
  const nw = nwTotals.total;
  // Wealth Builder Score (Day 5)
  const wscore = wealthScore(scoreInputs({ tx: yearTx, investments, ious, bills, items: nwItems, totals: nwTotals, cardDues: accTotals.cardDues, hasAccounts: accounts.length > 0, streams: incomeStreams, protection: settings.protection }));
  const budgetPct = overall && overall.limit > 0 ? Math.round((overall.spent / overall.limit) * 100) : null;
  const jarsSaved = jarsTotal + investments.filter((h) => h.goalId && vaults.some((v) => v.id === h.goalId)).reduce((sum, h) => sum + h.value, 0);
  const goalJars = vaults.filter((v) => v.goal);
  const goalShare = goalJars.length ? goalJars.reduce((sum, v) => sum + Math.min(savedOf(v), v.goal!), 0) / goalJars.reduce((sum, v) => sum + v.goal!, 0) : undefined;
  const budgetLeft = overall && overall.limit > 0 ? overall.limit - overall.spent : null;
  // how far through the calendar month we are, for the even-pace tick on Budgets
  const now_ = new Date();
  const monthThrough = now_.getDate() / new Date(now_.getFullYear(), now_.getMonth() + 1, 0).getDate();
  const budgetAhead = budgetPct !== null ? monthThrough * 100 - budgetPct : 0; // points under (positive) or over the even pace
  const liveAcc = accList.filter((a) => !a.archived);
  const incomeKey = ymKey(new Date());
  const incomeMonths = [2, 1, 0].map((k) => shiftMonth(incomeKey, -k));
  const incomeHistory = incomeMonths.map((k) => monthTotals(yearTx, k).income);
  const shortcuts: Shortcut[] = [
    {
      key: 'accounts', label: 'Accounts', icon: 'wallet-outline', wide: true,
      figure: accounts.length ? formatINR(Math.round(accHave)) : undefined,
      status: accounts.length === 0 ? 'Add your cash and bank accounts' : accStale ? 'Balances look old. Tap to update' : `across ${accounts.length} account${accounts.length === 1 ? '' : 's'}`,
      tone: accStale ? 'warn' : 'normal',
      visual: liveAcc.length ? <AccountSplit parts={liveAcc.filter((a) => a.type !== 'credit').map((a) => ({ name: a.name, amount: a.balance }))} /> : undefined,
      onPress: () => router.push('/accounts' as Href),
    },
    {
      key: 'budgets', label: 'Budgets', icon: 'pie-chart-outline',
      figure: budgetPct === null ? undefined : `${budgetPct}%`,
      status: budgetPct === null || budgetLeft === null ? 'Set a monthly limit' : budgetLeft < 0 ? `used, ${compactINR(-budgetLeft)} over` : budgetAhead >= 3 ? `used, under the even pace` : budgetAhead <= -3 ? `used, ahead of the even pace` : `used, right on pace`,
      tone: budgetPct === null ? 'normal' : budgetPct > 100 ? 'danger' : budgetPct > 80 ? 'warn' : 'normal',
      visual: budgetPct === null ? undefined : <PaceBar frac={budgetPct / 100} pace={monthThrough} color={budgetPct > 100 ? Corpus.danger : budgetAhead <= -3 ? Corpus.warning : Chip.orange} />,
      onPress: () => router.push('/budgets' as Href),
    },
    {
      key: 'jars', label: 'Jars', icon: 'file-tray-stacked-outline',
      figure: vaults.length ? compactINR(jarsSaved) : undefined,
      status: vaults.length === 0 ? 'Start saving for a goal' : goalShare != null ? (goalShare === 0 ? 'saved, goals at 0%' : `saved, ${goalShare < 0.01 ? 'under 1%' : `${Math.round(goalShare * 100)}%`} of goals`) : `saved in ${vaults.length} jar${vaults.length === 1 ? '' : 's'}`,
      progress: goalShare,
      level: vaults.length ? Math.max(0.04, goalShare ?? 0.3) : 0,
      onPress: () => router.push('/vaults' as Href),
    },
    {
      key: 'people', label: 'People', icon: 'swap-horizontal',
      // the net in big type; the bar under it shows both sides
      figure: repayNudge || iouTotals.toGet + iouTotals.toPay === 0 ? undefined : compactINR(Math.abs(iouTotals.toGet - iouTotals.toPay)),
      status: repayNudge ? `Time to repay ${repayNudge.borrowed.person}`
        : iouTotals.toGet + iouTotals.toPay === 0 ? 'All square with everyone'
        : iouTotals.toGet === iouTotals.toPay ? 'evens out' : iouTotals.toPay > iouTotals.toGet ? 'you owe, all in' : 'owed to you, all in',
      tone: repayNudge ? 'warn' : 'normal',
      visual: iouTotals.toGet + iouTotals.toPay > 0 ? <TwoSide get={iouTotals.toGet} pay={iouTotals.toPay} /> : undefined,
      onPress: () => router.push('/ious' as Href),
    },
    {
      key: 'income', label: 'Income', icon: 'git-branch-outline',
      figure: income > 0 ? compactINR(income) : undefined,
      status: income > 0 ? 'came in this month' : 'Nothing logged yet this month',
      visual: incomeHistory.some((v) => v > 0) ? <MiniBars values={incomeHistory} labels={incomeMonths.map((k) => monthLabel(k, 'short').split(' ')[0])} color={Chip.green} /> : undefined,
      onPress: () => router.push('/income' as Href),
    },
  ];

  // Bills and EMIs card: EMIs, credit cards and the other bills, one row each
  const dayMonth = (d: Date) => d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  const whenDue = (days: number, d: Date) => days < 0 ? `${-days} day${days === -1 ? '' : 's'} late` : days === 0 ? 'due today' : days === 1 ? 'due tomorrow' : `due ${dayMonth(d)}`;
  const liveBills = bills.filter((b) => b.active && !isFinished(b));
  const emiBills = liveBills.filter(isEmi);
  const otherBills = liveBills.filter((b) => !isEmi(b));
  const emiLoans = emiBills.filter((b) => b.loan).map((b) => loanStatus(b.loan!, isPaidThisMonth(b) && !isSkippedThisMonth(b))).filter((x) => !x.finished);
  const emiOwed = emiLoans.reduce((a, x) => a + x.outstanding, 0);
  const emiNext = billsAhead(emiBills, 45)[0];
  const otherNext = billsAhead(otherBills, 45)[0];
  const otherMonth = otherBills.filter((b) => dueThisMonth(b)).length;
  const otherLeft = unpaidThisMonth(otherBills);
  const otherPaid = otherBills.filter((b) => dueThisMonth(b) && isPaidThisMonth(b)).length;
  const cards = liveAcc.filter((a) => a.type === 'credit');
  const cardOwed = cards.filter((a) => a.balance > 0);
  const cardNext = cardOwed.map((a) => ({ a, d: nextCardDue(a) })).filter((x) => x.d).sort((x, y) => x.d!.daysLeft - y.d!.daysLeft)[0];
  const cardLimit = cards.reduce((a, c) => a + (c.creditLimit ?? 0), 0);
  const emiLeft = unpaidThisMonth(emiBills);
  const billLines: BillLine[] = [
    {
      key: 'emis', label: 'EMIs and loans', icon: 'home', amount: emiLeft, empty: emiBills.length === 0,
      sub: emiBills.length === 0 ? 'Add a loan or EMI'
        : [emiLeft > 0 && emiNext ? `Next ${whenDue(emiNext.daysAway, emiNext.date)}` : 'Paid this month', emiOwed > 0 ? `${compactINR(Math.round(emiOwed))} still owed` : null].filter(Boolean).join(', '),
      urgent: emiLeft > 0 && emiNext ? (emiNext.daysAway < 0 ? 'late' : emiNext.daysAway <= 1 ? 'soon' : undefined) : undefined,
      onPress: () => router.push('/bills' as Href),
    },
    {
      key: 'cards', label: 'Credit cards', icon: 'card', amount: accTotals.cardDues, empty: cards.length === 0,
      sub: cards.length === 0 ? 'Add a credit card' : cardOwed.length === 0 ? 'Nothing to pay'
        : [cardNext ? (cardNext.d!.daysLeft < 0 ? `Was due ${dayMonth(cardNext.d!.due)}` : cardNext.d!.daysLeft === 0 ? 'Pay today' : `Pay by ${dayMonth(cardNext.d!.due)}`) : 'No due date set', cardLimit > 0 ? `${Math.round((accTotals.cardDues / cardLimit) * 100)}% of limit used` : null].filter(Boolean).join(', '),
      urgent: cardNext ? (cardNext.d!.daysLeft < 0 ? 'late' : cardNext.d!.daysLeft <= 3 ? 'soon' : undefined) : undefined,
      onPress: () => router.push((cards.length ? '/bills' : '/accounts') as Href),
    },
    {
      key: 'bills', label: 'Other bills', icon: 'receipt', amount: otherLeft, empty: otherBills.length === 0,
      sub: otherBills.length === 0 ? 'Add rent, power, phone and the rest'
        : otherLeft <= 0 ? `All ${otherMonth} paid this month`
        : otherNext ? `Next ${otherNext.bill.name}, ${whenDue(otherNext.daysAway, otherNext.date)}` : `${otherMonth - otherPaid} left this month`,
      urgent: otherLeft > 0 && otherNext ? (otherNext.daysAway < 0 ? 'late' : otherNext.daysAway <= 1 ? 'soon' : undefined) : undefined,
      onPress: () => router.push('/bills' as Href),
    },
  ];

  // the step-by-step tour: each step is done when you actually do it
  const journey = journeyState({
    hasSpend: yearTx.some((x) => x.type === 'expense'), hasIncome: yearTx.some((x) => x.type === 'income'),
    accounts: accounts.length, incomeStreams: incomeStreams.length, bills: bills.length,
    budget: !!settings.monthlyBudget || Object.keys(settings.categoryBudgets ?? {}).length > 0,
    jars: vaults.length, ious: ious.length, investments: investments.length,
  }, settings);

  // "Your numbers": what people are most curious about, each with what changed
  const nowKey = ymKey(new Date());
  const prevKey = shiftMonth(nowKey, -1);
  const dayN = new Date().getDate();
  const mNow = monthTotals(yearTx, nowKey);
  const mPrev = monthTotals(yearTx, prevKey, dayN);
  const topCats = byCategory(yearTx, nowKey).slice(0, 2).map((c) => ({ id: c.id, label: c.label }));
  const challenge = settings.challenges?.active?.[0];
  const challengeState = challenge ? evaluate(challenge, yearTx, jarEntries, dailyLimitFor(yearTx, settings.monthlyBudget)) : null;
  const snapKeys = Object.keys(nwSnaps ?? {}).sort().filter((k) => k < nowKey);
  const lastSnap = snapKeys[snapKeys.length - 1];
  const nwFrom = lastSnap ? nwSnaps[lastSnap].total : null;
  const lastScore = settings.scoreLog?.[prevKey];
  const goal = vaults.filter((v) => v.goal && savedOf(v) < v.goal).sort((a, b) => savedOf(b) / b.goal! - savedOf(a) / a.goal!)[0];
  const numberCards: NumberCard[] = [];
  if (accounts.length > 0 || assets.length > 0 || investments.length > 0) numberCards.push({
    key: 'nw', hero: true, label: 'Net worth', value: formatINR(Math.round(nw)),
    line: nwFrom != null ? `${fmtDelta(nw - nwFrom)} since ${monthLabel(lastSnap, 'short')}` : 'All you own, minus all you owe',
    tone: nwFrom == null ? 'neutral' : nw >= nwFrom ? 'up' : 'down',
    status: nwFrom == null ? undefined : nw >= nwFrom ? 'Growing' : 'Dipped',
    visual: (ink) => <NetWorthLine values={[...snapKeys.slice(-5).map((k) => nwSnaps[k].total), nw]} ink={ink} />,
    onPress: () => router.push('/networth' as Href),
  });
  if (wscore.known >= 2) numberCards.push({
    key: 'score', label: 'Wealth score', value: `${wscore.score}/100`, side: true,
    line: lastScore != null && lastScore !== wscore.score ? `${wscore.score > lastScore ? 'Up' : 'Down'} ${Math.abs(wscore.score - lastScore)} since ${monthLabel(prevKey, 'short')}. ${wscore.grade}` : wscore.topFix?.fix ? `Next: ${wscore.topFix.fix.split('. ')[0].replace(/\.$/, '')}.` : String(wscore.grade),
    tone: lastScore != null && lastScore !== wscore.score ? (wscore.score > lastScore ? 'up' : 'down') : 'neutral',
    status: wscore.score >= 70 ? 'Strong' : wscore.score >= 45 ? 'Good' : 'Building',
    visual: (ink) => <ScoreRing score={wscore.score} ink={ink} />,
    onPress: () => router.push('/wealth' as Href),
  });
  if (mNow.spent > 0 || mPrev.spent > 0) {
    const d = mNow.spent - mPrev.spent;
    numberCards.push({
      key: 'vs', label: 'This month vs last', value: formatINR(mNow.spent),
      line: mPrev.spent === 0 ? `Spent so far in ${monthLabel(nowKey, 'short')}` : d === 0 ? `Same as ${monthLabel(prevKey, 'short')} by day ${dayN}` : `${formatINR(Math.abs(d))} ${d > 0 ? 'more' : 'less'} than ${monthLabel(prevKey, 'short')} by day ${dayN}`,
      tone: mPrev.spent === 0 || d === 0 ? 'neutral' : d > 0 ? 'down' : 'up',
      status: mPrev.spent === 0 || d === 0 ? undefined : d > 0 ? 'Watch' : 'Lighter',
      visual: (ink) => <Versus now={mNow.spent} then={mPrev.spent} nowLabel={monthLabel(nowKey, 'short')} thenLabel={monthLabel(prevKey, 'short')} ink={ink} />,
      onPress: () => router.push('/analytics' as Href),
    });
  }
  if (mNow.income > 0 && mNow.savingsRate != null) numberCards.push({
    key: 'kept', label: 'Kept this month', value: `${mNow.savingsRate}%`,
    line: mNow.saved >= 0 ? `${formatINR(mNow.saved)} of the ${formatINR(mNow.income)} that came in` : `${formatINR(-mNow.saved)} more went out than came in`,
    tone: mNow.savingsRate >= 20 ? 'up' : mNow.savingsRate < 0 ? 'down' : 'neutral',
    status: mNow.savingsRate >= 20 ? 'Healthy' : mNow.savingsRate < 0 ? 'Short' : 'Okay',
    visual: (ink) => <Meter frac={Math.max(0, mNow.savingsRate! / 100)} ink={ink} mark={0.2} right="The tick is 20%, a healthy month" />,
    onPress: () => router.push('/analytics' as Href),
  });
  if (goal) numberCards.push({
    key: 'jar', label: 'Closest goal', value: `${Math.round((savedOf(goal) / goal.goal!) * 100)}%`,
    line: `${goal.name}: ${formatINR(goal.goal! - savedOf(goal))} to go`,
    visual: (ink) => <JarVisual level={savedOf(goal) / goal.goal!} ink={ink} />,
    onPress: () => router.push({ pathname: '/vault/[id]', params: { id: goal.id } }),
  });
  if (debtPlan?.freeBy) numberCards.push({
    key: 'debt', label: 'Debt-free by', value: debtPlan.freeBy.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' }),
    line: debtPlan.paidOff > 0 ? `${Math.round(debtPlan.pct * 100)}% paid off since you started` : 'If you keep to your payoff plan',
    tone: debtPlan.paidOff > 0 ? 'up' : 'neutral',
    status: debtPlan.paidOff > 0 ? 'Shrinking' : undefined,
    visual: (ink) => <Meter frac={debtPlan.pct} ink={ink} left="Paid off" right={`${Math.round(debtPlan.pct * 100)}%`} />,
    onPress: () => router.push('/debts' as Href),
  });

  // at-a-glance numbers for the strip under the ring
  const todayKey = new Date().toDateString();
  const todayTx = yearTx.filter((x) => x.type === 'expense' && new Date(x.date).toDateString() === todayKey);
  const spentTodayAll = todayTx.reduce((a, x) => a + x.amount, 0);
  const todayCount = todayTx.length;
  const wk = weekSpend(yearTx);
  const nextBill = billsAhead(bills, 30)[0];
  // the paper behind the header follows your money: mint on track, butter when careful, rose when over
  const moodColor = loading || safe.status === 'noData' ? Chip.indigo : safe.status === 'ok' ? Chip.green : safe.status === 'tight' ? Chip.yellow : Chip.red;

  return (
    <SafeAreaView style={styles.safe} edges={[]}>
      <PaperBand color={moodColor} height={insets.top + 150} scrollY={scrollY} />
      <Animated.ScrollView
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], { useNativeDriver: true })}
        scrollEventThrottle={16}
        style={styles.scroll}
        contentContainerStyle={[styles.content, { paddingTop: insets.top + 8 }]}
        showsVerticalScrollIndicator={false}
      >
        <HomeHeader streak={streak.days} loggedToday={streak.loggedToday} ink={paper(moodColor).fg} />
        <HeroCard result={safe} days={spentByDay} paidIn={paidIn} loading={loading || jarsLoading} onPress={() => setShowSafe(true)} />
        <View style={styles.actions}>
          <Tap style={styles.primary} onPress={() => router.push('/add' as Href)} accessibilityRole="button">
            <Ionicons name="add" size={22} color={Corpus.onGold} />
            <Text style={styles.primaryText}>Add spend</Text>
          </Tap>
          <View style={styles.secondaryRow}>
            <Tap style={styles.secondary} onPress={() => router.push('/add?paste=1' as Href)} accessibilityRole="button">
              <Ionicons name="scan" size={18} color={Corpus.text} />
              <Text style={styles.secondaryText}>Scan a receipt</Text>
            </Tap>
            <Tap style={styles.secondary} onPress={() => setShowAfford(true)} accessibilityRole="button">
              <Ionicons name="help-circle-outline" size={18} color={Corpus.text} />
              <Text style={styles.secondaryText}>Can I afford it?</Text>
            </Tap>
          </View>
        </View>
        {!loading && (
          <PulseStrip items={[
            { key: 'today', icon: 'today', color: PULSE_COLORS.today, label: 'Spent today', value: formatINR(spentTodayAll), sub: spentTodayAll ? `${todayCount} spend${todayCount === 1 ? '' : 's'}` : 'Nothing yet', onPress: () => router.push('/transactions' as Href) },
            { key: 'week', icon: 'calendar', color: PULSE_COLORS.week, label: 'This week', value: formatINR(Math.round(wk.total)), sub: wk.total ? `${formatINR(Math.round(wk.avg))} a day` : 'Nothing yet', onPress: () => router.push('/analytics' as Href) },
            nextBill
              ? { key: 'bill', icon: 'receipt', color: PULSE_COLORS.bill, label: nextBill.daysAway <= 0 ? 'Due today' : nextBill.daysAway === 1 ? 'Due tomorrow' : `In ${nextBill.daysAway} days`, value: formatINR(nextBill.bill.amount), sub: nextBill.bill.name, tone: nextBill.daysAway <= 1 ? Corpus.warning : undefined, onPress: () => router.push('/bills' as Href) }
              : { key: 'bill', icon: 'receipt', color: PULSE_COLORS.bill, label: 'Next bill', value: 'None', sub: 'in the next 30 days', onPress: () => router.push('/bills' as Href) },
          ]} />
        )}
        {!loading && !yearLoading && mNow.spent > 0 && (
          <MonthSentence
            label={`${monthLabel(nowKey, 'long').split(' ')[0]} so far`}
            bits={monthBits({ spent: mNow.spent, income: mNow.income, rate: mNow.savingsRate, top: topCats })}
            onPill={(id) => router.push(`/category/${id}?month=${nowKey}` as Href)}
          />
        )}
        {!loading && !yearLoading && <YourNumbers cards={numberCards} />}
        {!loading && <Shortcuts items={shortcuts} />}
        {!loading && <BillsCard total={emiLeft + otherLeft + accTotals.cardDues} lines={billLines} onPress={() => router.push('/bills' as Href)} />}
        {needsCount > 0 && (
          <View style={styles.needsHead}>
            <Text style={styles.needsTitle} accessibilityRole="header">Needs you</Text>
            <View style={styles.needsBadge}><Text style={styles.needsBadgeText}>{needsCount}</Text></View>
          </View>
        )}
        <BillAlerts
          bills={bills}
          onPay={(b) => setPaying(b)}
          onPaid={(b) => payBill(b, b.amount, openDue(b).date)}
          onOpen={(b) => router.push(`/bill/${b.id}` as Href)}
        />
        {smsWaiting > 0 && (
          <Pressable style={({ pressed }) => [styles.linkCard, pressed && { opacity: 0.8 }]} onPress={() => router.push('/sms-review' as Href)} accessibilityRole="button">
            <IconChip icon="chatbubble-ellipses" color={Chip.blue} size={32} />
            <Text style={styles.linkText}>{smsWaiting} bank payment{smsWaiting > 1 ? 's' : ''} to log</Text>
            <Text style={styles.linkValue}>Review</Text>
            <Ionicons name="chevron-forward" size={16} color={Corpus.textFaint} />
          </Pressable>
        )}
        {pausedPlans.map((pp) => (
          <Pressable key={pp.jar!.id} style={({ pressed }) => [styles.pausedCard, pressed && { opacity: 0.85 }]} onPress={() => router.push({ pathname: '/vault/[id]', params: { id: pp.jar!.id } })} accessibilityRole="button">
            <IconChip icon="pause" color={Chip.orange} size={38} />
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={styles.pausedTitle}>{pp.name} plan is paused</Text>
              <Text style={styles.pausedText}>It needs {formatINR(pp.need)} this month, more than you can spare. Pick a date that fits.</Text>
            </View>
            <View style={styles.pausedBtn}><Text style={styles.pausedBtnText}>Fix</Text></View>
          </Pressable>
        ))}
        {behind && <CatchUpCard data={behind} onPress={() => router.push(`/add?catchup=1` as Href)} />}
        <DebtPlanCard s={debtPlan} onOpen={() => router.push('/debts' as Href)} onAnswer={answerExtra} onSeenCleared={seenCleared} />
        {showMonth && (
          <MonthReportCard
            r={mReport}
            verdict={monthVerdict(mReport)}
            plan={mPlan}
            onAct={actPlan}
            onOpen={() => router.push(`/analytics?month=${lmKey}` as Href)}
            onYear={() => router.push('/reports' as Href)}
            onWrapped={() => router.push(`/wrapped?month=${lmKey}` as Href)}
            onClose={() => review === '1' ? router.setParams({ review: undefined }) : saveSettings({ dismissedInsights: [...(settings.dismissedInsights ?? []), `mreport:${lmKey}`] }).catch(() => {})}
          />
        )}
        <MoneyReminders items={reminders} onPress={(r) => router.push((r?.href ?? (reminders.every((x) => x.href) ? reminders[0].href : '/ious')) as Href)} />
        <UpcomingBills bills={bills} sips={upcomingSips} subs={{ monthly: subs.monthly, count: subs.active.length }} onPress={() => router.push('/bills' as Href)} onSip={() => router.push('/invest' as Href)} onSubs={() => router.push('/subscriptions' as Href)} />
        {yearTx.length > 0 && <WeekCard tx={yearTx} onPress={() => router.push('/analytics' as Href)} />}
        <InsightsCard items={insights} />
        {loading ? (
          <ActivityIndicator color={Corpus.gold} style={styles.loader} />
        ) : error ? (
          <Text style={styles.errorText}>{error}</Text>
        ) : recent.length === 0 ? (
          <Group title="Recent">
            <GroupRow icon="add" color={Chip.green} title="Log your first spend" subtitle="Takes 3 seconds" onPress={() => router.push('/add' as Href)} />
          </Group>
        ) : (
          <Group animate title="Recent" action="See all" onAction={() => router.push('/transactions' as Href)}>
            {recent.map((tx) => (
              <TransactionRow key={tx.id} tx={tx} withDay onPress={() => router.push({ pathname: '/edit/[id]', params: { id: tx.id } })} />
            ))}
          </Group>
        )}
        {/* challenges are a nice extra, so they wait at the very end */}
        {!loading && !yearLoading && challenge && challengeState && (
          <ChallengeCard c={challenge} st={challengeState} compact onPress={() => router.push('/challenges' as Href)} />
        )}
        {!loading && !yearLoading && !challenge && (
          <ChallengeInvite onPress={() => router.push('/challenges' as Href)} />
        )}
      </Animated.ScrollView>
      {/* iOS-style compact title: fades in once the big "Today" scrolls away */}
      <Animated.View pointerEvents="none" style={[styles.compact, compactBlur, { height: insets.top + 48, paddingTop: insets.top, opacity: scrollY.interpolate({ inputRange: [44, 76], outputRange: [0, 1], extrapolate: 'clamp' }) }]}>
        <Text style={styles.compactText}>Today</Text>
      </Animated.View>
      <SafeToSpendSheet visible={showSafe} result={safe} onClose={() => setShowSafe(false)} />
      <AffordSheet
        visible={showAfford} onClose={() => setShowAfford(false)} safe={safe}
        have={accounts.length > 0 ? accHave : null} cardDues={accTotals.cardDues}
        billsNext30={upcomingBills(bills).reduce((a, b) => a + b.amount, 0)} flow={monthlyFlow(yearTx)}
        onStartJar={async (name, goal, targetDate) => {
          await addVault({ name, icon: 'gift', color: VAULT_COLORS[0], goal, targetDate, kind: 'goal' });
          showToast({ message: `Jar “${name}” started` });
        }}
      />
      <PayBillSheet bill={paying} onClose={() => setPaying(null)} onPay={payBill} onSkip={skipBill} />
      {/* the getting-started tour pops up over Today until it's done */}
      {!loading && !yearLoading && !(journey.finished && journey.hidden) && (
        <JourneyPopup done={journey.done} index={journey.index} current={journey.current} finished={journey.finished}
          onGo={(st) => router.push(st.route as Href)}
          onSkip={(st) => saveSettings({ journey: { ...(settings.journey ?? {}), skipped: [...(settings.journey?.skipped ?? []), st.id] } }).catch(() => {})}
          onClose={() => saveSettings({ journey: { ...(settings.journey ?? {}), doneAt: new Date().toISOString() } }).catch(() => {})} />
      )}
    </SafeAreaView>
  );
}