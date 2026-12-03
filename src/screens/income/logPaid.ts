import { updateIncomeStream } from '@/services/incomeStreams';
import { addTransaction } from '@/services/transactions';
import type { IncomeStream } from '@/types/incomeStream';

// "Got paid" saves a normal income entry linked to the source, so it shows everywhere income does
// Money in from a source goes into the account it was paid into, and that account's balance goes up.
// The first time you pick an account for a source, the source remembers it for next time.
export const logPaid = async (stream: IncomeStream, amount: number, date: Date, note: string | undefined, accountId?: string) => {
  await addTransaction({ type: 'income', amount: Math.round(amount * 100) / 100, category: stream.type, streamId: stream.id, date: date.toISOString(), note: note ?? stream.name, accountId });
  if (accountId && accountId !== stream.accountId) await updateIncomeStream(stream.id, { accountId }).catch(() => {});
};
