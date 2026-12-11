// How the person earns. Several can be true at once
// (e.g. a salaried developer who also freelances on weekends).
export type WorkMode = 'salaried' | 'freelancer' | 'founder';

export type Settings = {
  displayName?: string;   // shown in the Home greeting
  workModes?: WorkMode[]; // chosen during onboarding
  onboardedAt?: string;
  defaultAccountId?: string;
  checkinTotals?: { date: string; net: number }[]; // money you have − card dues, at each "Update balances" (max 26) // pre-selected in Add
  setAside?: number;        // money in your account that is NOT for spending this month
  cycleStartDay?: number;   // 1–28: your month starts on pay day, not the 1st
  // Phone notification types — missing means ON
  notify?: { people?: boolean; cards?: boolean; checkin?: boolean; budget?: boolean; sips?: boolean; daily?: boolean; weekly?: boolean };
  briefingHour?: number; // morning briefing time (24h), default 9
  notifyMode?: 'all' | 'digest' | 'urgent'; // how often phone notifications come
  quietHours?: { from: number; to: number } | null; // no notifications between these hours (default 22–8); null = off
  // Gold price: live market rate (default) or your own jeweller's rate
  investGoals?: InvestGoal[];
  debtPlan?: DebtPlanSettings; // payoff plan choices + progress
  inbox?: Record<string, InboxMark>; // reminder id → done / snoozed
  dismissedInsights?: string[]; // smart-detection findings you said no to
  seenGuides?: string[]; // screens whose "what this screen is for" guide you closed
  journey?: { visited?: string[]; skipped?: string[]; doneAt?: string }; // the step-by-step tour for new users
  scoreLog?: Record<string, number>; // wealth score by month, YYYY-MM → 0–100
  // Insurance, as you told us (the app can't see policies). Feeds the "Covered if something goes wrong" part of the score
  protection?: { health?: boolean; healthCover?: number; dependents?: boolean; term?: boolean; termCover?: number; answeredAt?: string };
  mixTarget?: { equity: number }; // % of investments you want in equity
  hideAmounts?: boolean; // Invest: show •••• instead of rupee amounts (percentages stay), like a broker's privacy mode
  watchlist?: string[]; // stock symbols (RELIANCE.NS) and fund codes (mf:122639)
  gold?: { mode?: 'live' | 'custom'; customRate24k?: number; lastLive?: { rate: number; at: string } };
  upiId?: string;          // added to lent-money reminders, e.g. name@okaxis
  phones?: Record<string, string>; // person key (lowercase name) → mobile number, for WhatsApp reminders   // ISO — set when first-run setup is finished or skipped
  monthlyBudget?: number; // total spending budget per month, in INR
  categoryBudgets?: Record<string, number>; // expense category id → monthly limit, e.g. { food: 8000 }
  challenges?: { active?: ActiveChallenge[]; done?: DoneChallenge[] }; // short goals Corpus checks from what you log
  currency: 'INR';
};

// Used before the first save, and to fill any missing fields
export const DEFAULT_SETTINGS: Settings = {
  currency: 'INR',
};

export type InvestGoal = { id: string; name: string; target: number; by: string; icon?: string };

export type DebtPlanSettings = {
  strategy: 'avalanche' | 'snowball';
  extra: number;                                   // extra a month on top of EMIs / minimums
  startedAt?: string;                              // when the plan started (progress is measured from here)
  startTotal?: number;
  startDebts?: { id: string; name: string; balance: number }[];
  log?: Record<string, 'paid' | 'skipped'>;        // cycle month (YYYY-MM) → did the extra go in?
  seenCleared?: string[];                          // debts whose "cleared!" card you've already seen
};

export type InboxMark = { done?: string; snooze?: string }; // ISO times: when marked done / snoozed until

export type ChallengeKind = 'under7' | 'weekend' | 'skip7' | 'log7' | 'jar1k';
export type ActiveChallenge = { id: string; kind: ChallengeKind; start: string; category?: string }; // start: YYYY-MM-DD
export type DoneChallenge = { id: string; kind: ChallengeKind; start: string; end: string; category?: string };
