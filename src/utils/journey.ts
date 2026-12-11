import type { Settings } from '@/types/settings';

// The step-by-step tour for new users: one step at a time, each done when you actually do it
// (or, for screens you only look at, when you open them). Every step points at the next screen,
// so the app opens up like connecting dots.

export type JourneyStepId = 'spend' | 'account' | 'income' | 'bill' | 'budget' | 'jar' | 'insights' | 'people' | 'invest' | 'networth';

export type JourneyStep = {
  id: JourneyStepId;
  route: string;          // where Go takes you
  screen: string;         // the screen it lives on (matches the screen guides)
  title: string;          // what to do, in a few words
  why: string;            // why it matters, one line
  go: string;             // the button
  unlocks: string;        // said once it's done: what this opens up
  optional?: boolean;     // can be skipped (not everyone lends money or invests)
  visit?: boolean;        // done by opening the screen
};

export const JOURNEY: JourneyStep[] = [
  { id: 'spend', route: '/add', screen: 'add', title: 'Log your first spend', why: 'Everything in Corpus starts here. Chai, an auto, lunch, anything you spent today.', go: 'Add a spend',
    unlocks: 'Your spends now shape what you can spend each day on Today.' },
  { id: 'account', route: '/accounts', screen: 'accounts', title: 'Add where your money sits', why: 'Your bank, cash or wallet, so Corpus knows what you really have.', go: 'Open Accounts',
    unlocks: 'Pick this account when you add a spend, and its balance moves by itself.' },
  { id: 'income', route: '/income', screen: 'income', title: 'Add your income', why: 'Salary, freelance or rent, so each month has a starting point.', go: 'Open Income',
    unlocks: 'Today now splits your income across the days of the month.' },
  { id: 'bill', route: '/bills', screen: 'bills', title: 'Add a bill or EMI', why: 'Rent, an EMI, a recharge. Corpus reminds you before it is due and keeps the money aside.', go: 'Open Bills',
    unlocks: 'You will get a reminder before it is due, and its money is kept out of what you can spend.' },
  { id: 'budget', route: '/budgets', screen: 'budgets', title: 'Set a monthly budget', why: 'One number for the month, or a limit on the category you overspend on.', go: 'Open Budgets',
    unlocks: 'The rings now show if you are spending faster than the month.' },
  { id: 'jar', route: '/vaults', screen: 'jars', title: 'Start a jar', why: 'Money for one goal: an emergency fund, a trip, tax.', go: 'Open Jars',
    unlocks: 'Give the jar a goal and a date, and Corpus tells you how much to add each month.' },
  { id: 'insights', route: '/analytics', screen: 'insights', title: 'See where your money went', why: 'Your spends by category, against last month.', go: 'Open Insights', visit: true,
    unlocks: 'Come back after a week of spends to see your patterns.' },
  { id: 'people', route: '/ious', screen: 'people', title: 'Note money with a friend', why: 'Lent or borrowed? Write it down and get a reminder when it is due.', go: 'Open People', optional: true,
    unlocks: 'Corpus reminds you when it is due, and you can settle it in parts.' },
  { id: 'invest', route: '/invest', screen: 'invest', title: 'Add an investment', why: 'Stocks, mutual funds, an FD or gold, with live prices.', go: 'Open Invest', optional: true,
    unlocks: 'Your investments now count in your net worth and can fill a jar.' },
  { id: 'networth', route: '/networth', screen: 'networth', title: 'See your net worth', why: 'Everything you own minus everything you owe, in one number.', go: 'Open Net worth', visit: true,
    unlocks: 'You have seen all of Corpus.' },
];

export type JourneyData = {
  hasSpend: boolean; accounts: number; incomeStreams: number; hasIncome: boolean; bills: number;
  budget: boolean; jars: number; ious: number; investments: number;
};

export function stepDone(id: JourneyStepId, d: JourneyData, j: NonNullable<Settings['journey']>): boolean {
  if (j.skipped?.includes(id)) return true;
  switch (id) {
    case 'spend': return d.hasSpend;
    case 'account': return d.accounts > 0;
    case 'income': return d.incomeStreams > 0 || d.hasIncome;
    case 'bill': return d.bills > 0;
    case 'budget': return d.budget;
    case 'jar': return d.jars > 0;
    case 'people': return d.ious > 0;
    case 'invest': return d.investments > 0;
    case 'insights': case 'networth': return !!j.visited?.includes(id);
  }
}

// Where you are: steps done, the one to do now, and whether the whole tour is over
export function journeyState(d: JourneyData, settings: Settings) {
  const j = settings.journey ?? {};
  const done = JOURNEY.map((s) => stepDone(s.id, d, j));
  const index = done.indexOf(false);
  return {
    done,
    count: done.filter(Boolean).length,
    current: index === -1 ? null : JOURNEY[index],
    index,
    finished: index === -1,
    hidden: !!j.doneAt, // the finish card was closed
  };
}
