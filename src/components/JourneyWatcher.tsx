import { useToast } from '@/context/ToastContext';
import { useAccounts } from '@/hooks/useAccounts';
import { useBills } from '@/hooks/useBills';
import { useIncomeStreams } from '@/hooks/useIncomeStreams';
import { useInvestments } from '@/hooks/useInvestments';
import { useIous } from '@/hooks/useIous';
import { useSettings } from '@/hooks/useSettings';
import { useTransactions } from '@/hooks/useTransactions';
import { useVaults } from '@/hooks/useVaults';
import { JOURNEY, journeyState } from '@/utils/journey';
import { setJourneyNext } from '@/utils/journeyStore';
import { useRouter, type Href } from 'expo-router';
import { useEffect, useRef } from 'react';

// Watches the getting-started tour in the background. When you finish a step it says what that just
// opened up and offers Next, straight to the next step's screen. It also tells the tab bar where to put its dot.
export default function JourneyWatcher() {
  const router = useRouter();
  const { showToast } = useToast();
  const { settings, loading: l1 } = useSettings();
  const { transactions, loading: l2 } = useTransactions('last12Months');
  const { accounts, loading: l3 } = useAccounts();
  const { streams, loading: l4 } = useIncomeStreams();
  const { bills, loading: l5 } = useBills();
  const { vaults, loading: l6 } = useVaults();
  const { ious, loading: l7 } = useIous();
  const { investments, loading: l8 } = useInvestments();
  const loading = l1 || l2 || l3 || l4 || l5 || l6 || l7 || l8;

  const state = journeyState({
    hasSpend: transactions.some((x) => x.type === 'expense'), hasIncome: transactions.some((x) => x.type === 'income'),
    accounts: accounts.length, incomeStreams: streams.length, bills: bills.length,
    budget: !!settings.monthlyBudget || Object.keys(settings.categoryBudgets ?? {}).length > 0,
    jars: vaults.length, ious: ious.length, investments: investments.length,
  }, settings);

  const closed = !!settings.journey?.doneAt;
  const before = useRef<boolean[] | null>(null);
  const key = state.done.map((d) => (d ? 1 : 0)).join('');

  useEffect(() => {
    if (loading) return;
    setJourneyNext(closed || state.finished ? null : state.current?.route ?? null);
    const prev = before.current;
    before.current = state.done;
    if (!prev || closed) return; // the first look after opening the app is the baseline, not news
    const skipped = settings.journey?.skipped ?? [];
    const justDone = JOURNEY.find((st, i) => state.done[i] && !prev[i] && !skipped.includes(st.id));
    if (!justDone) return;
    const next = state.current;
    if (state.finished) {
      showToast({ message: 'Tour done. You have explored all of Corpus.', celebrate: true, duration: 7000 });
    } else if (next) {
      showToast({
        message: `Done: ${justDone.title.toLowerCase()}. ${justDone.unlocks}`,
        actionLabel: `Next: ${next.title.toLowerCase()}`,
        onAction: () => router.push(next.route as Href),
        celebrate: true,
        duration: 8000,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, loading, closed]);

  return null;
}
