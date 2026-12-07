import BezelRing from '@/components/charts/BezelRing';
import Orbits from '@/components/fx/Orbits';
import { Tap } from '@/components/ui';
import { Corpus, Font, PastelBright, tabular, Type } from '@/constants/theme';
import { useEntrance } from '@/hooks/useEntrance';
import type { Bill } from '@/types/bill';
import { dueThisMonth, endLabel, isPaidThisMonth, isSkippedThisMonth, nextDue, remainingPayments } from '@/utils/bills';
import { formatINR } from '@/utils/format';
import { loanStatus } from '@/utils/loan';
import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

const shortDate = (d: Date) => d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
const ymLabel = (ym: string) => new Date(Number(ym.slice(0, 4)), Number(ym.slice(5)) - 1, 1).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });
const monthsBetween = (a: string, b: string) => (Number(b.slice(0, 4)) - Number(a.slice(0, 4))) * 12 + Number(b.slice(5)) - Number(a.slice(5));

// One EMI as a loan card, in the Today design: lilac paper with orbit lines, a bezel ring for how much
// is paid off, what is still owed, the EMI, when it ends, one cell per EMI, interest still ahead, and
// a Pay button while this month's EMI is waiting. Tap anywhere else for the full loan details.
export default function EmiCard({ bill, onOpen, onPay }: { bill: Bill; onOpen: () => void; onPay: () => void }) {
  const t = useEntrance(900, 1);
  const p = PastelBright.lilac;
  const ink = { color: p.fg };
  const paidNow = isPaidThisMonth(bill) && !isSkippedThisMonth(bill);
  const st = bill.loan ? loanStatus(bill.loan, paidNow) : null;

  // progress: from the loan schedule when there are loan details, else from the first and last month
  let total = 0, done = 0, owed: number | null = null, ends = endLabel(bill), interestAhead: number | null = null;
  if (st) {
    total = st.totalCount; done = st.paidCount; owed = st.outstanding; ends = ymLabel(st.endMonth); interestAhead = st.interestRemaining;
  } else if (bill.endMonth) {
    total = Math.max(1, monthsBetween(bill.startMonth, bill.endMonth) + 1);
    const left = remainingPayments(bill) ?? 0;
    done = Math.max(0, total - left);
    owed = left * bill.amount;
  }
  const left = Math.max(0, total - done);
  const frac = total > 0 ? done / total : 0;

  // where this month's EMI stands
  const n = nextDue(bill);
  const waiting = dueThisMonth(bill) && !isPaidThisMonth(bill);
  const pill = !bill.active ? { text: 'Paused', bg: p.fg + '1F', fg: p.fg }
    : waiting && n.daysAway < 0 ? { text: `${-n.daysAway} day${n.daysAway === -1 ? '' : 's'} late`, bg: Corpus.danger, fg: Corpus.onGold }
    : waiting && n.daysAway === 0 ? { text: 'Due today', bg: Corpus.warning, fg: Corpus.onGold }
    : waiting ? { text: `Due ${shortDate(n.date)}`, bg: p.fg, fg: p.bg }
    : isSkippedThisMonth(bill) ? { text: `Skipped. Next ${shortDate(n.date)}`, bg: p.fg + '1F', fg: p.fg }
    : { text: `Paid. Next ${shortDate(n.date)}`, bg: p.fg, fg: p.bg };

  return (
    <Tap onPress={onOpen} scaleTo={0.985} style={[s.card, { backgroundColor: p.bg }]} accessibilityRole="button"
      accessibilityLabel={`${bill.name}, ${formatINR(bill.amount)} a month. ${pill.text}.${owed !== null ? ` ${formatINR(Math.round(owed))} still owed.` : ''}${total ? ` ${done} of ${total} paid.` : ''}`}>
      <Orbits ink={p.fg} body={p.icon} turn={2.2} />
      <View style={s.head}>
        <View style={{ flex: 1 }}>
          <Text style={[s.name, ink]} numberOfLines={1}>{bill.name}</Text>
          <Text style={[s.sub, ink]} numberOfLines={1}>{formatINR(bill.amount)} a month{bill.loan?.lender ? `, ${bill.loan.lender}` : ''}</Text>
        </View>
        <View style={[s.pill, { backgroundColor: pill.bg }]}>
          <Text style={[s.pillText, { color: pill.fg }]}>{pill.text}</Text>
        </View>
      </View>

      <View style={s.middle}>
        <BezelRing frac={frac} t={t} color={p.fg} track={p.fg + '17'} center={total ? `${Math.round(frac * 100)}%` : '—'} unit="paid off" size={92} />
        <View style={{ flex: 1, gap: 8 }}>
          <View>
            <Text style={[s.label, ink]}>Still owed</Text>
            <Text style={[s.big, ink]}>{owed !== null ? formatINR(Math.round(owed)) : 'Add loan details'}</Text>
          </View>
          <View style={s.pair}>
            <View style={{ flex: 1 }}>
              <Text style={[s.label, ink]}>Ends</Text>
              <Text style={[s.value, ink]}>{ends ?? 'No end set'}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[s.label, ink]}>EMIs left</Text>
              <Text style={[s.value, ink]}>{total ? `${left} of ${total}` : '—'}</Text>
            </View>
          </View>
        </View>
      </View>

      {total > 0 && total <= 60 && (
        <View style={s.cells} accessibilityLabel={`${done} of ${total} EMIs paid`}>
          {Array.from({ length: total }, (_, i) => (
            <View key={i} style={[s.cell, { backgroundColor: i < done ? p.fg : i === done ? p.icon : p.fg + '1A' }]} />
          ))}
        </View>
      )}

      <View style={[s.foot, { borderTopColor: p.fg + '1F' }]}>
        <Text style={[s.footText, ink]} numberOfLines={1}>
          {interestAhead !== null ? `${formatINR(Math.round(interestAhead))} interest still ahead` : st === null && !bill.loan ? 'Add the rate to see interest' : 'No interest left'}
        </Text>
        {waiting && bill.active ? (
          <Pressable onPress={onPay} hitSlop={6} style={({ pressed }) => [s.pay, { backgroundColor: p.fg }, pressed && { opacity: 0.8 }]} accessibilityRole="button" accessibilityLabel={`Pay ${bill.name}`}>
            <Text style={[s.payText, { color: p.bg }]}>Pay {formatINR(bill.amount)}</Text>
          </Pressable>
        ) : (
          <View style={s.more}><Text style={[s.footText, ink]}>Details</Text><Ionicons name="chevron-forward" size={14} color={p.fg} /></View>
        )}
      </View>
    </Tap>
  );
}

const s = StyleSheet.create({
  card: { borderRadius: 26, padding: 16, overflow: 'hidden', gap: 12 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  name: { fontSize: Type.title, fontFamily: Font.displayBold },
  sub: { fontSize: Type.small, opacity: 0.75, ...tabular },
  pill: { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 5 },
  pillText: { fontSize: Type.small, fontFamily: Font.displayBold, ...tabular },
  middle: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  label: { fontSize: Type.small, opacity: 0.7 },
  big: { fontSize: Type.h2, fontFamily: Font.displayBold, letterSpacing: -0.4, ...tabular },
  value: { fontSize: Type.label, fontFamily: Font.displayBold, ...tabular },
  pair: { flexDirection: 'row', gap: 10 },
  cells: { flexDirection: 'row', flexWrap: 'wrap', gap: 3 },
  cell: { width: 12, height: 8, borderRadius: 3 },
  foot: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10, paddingTop: 10, borderTopWidth: 1 },
  footText: { fontSize: Type.small, fontFamily: Font.display, ...tabular },
  pay: { borderRadius: 999, paddingHorizontal: 14, paddingVertical: 7 },
  payText: { fontSize: Type.body, fontFamily: Font.displayBold, ...tabular },
  more: { flexDirection: 'row', alignItems: 'center', gap: 2 },
});
