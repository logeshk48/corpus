import { IconChip, Tap } from '@/components/ui';
import { Chip, Corpus, Font, PastelBright, tabular, Type } from '@/constants/theme';
import type { Bill } from '@/types/bill';
import { monthlyBillsTotal, needsAmount, upcomingBills } from '@/utils/bills';
import { formatINR } from '@/utils/format';
import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

function when(daysAway: number) {
  if (daysAway < 0) return { text: `${-daysAway} day${daysAway === -1 ? '' : 's'} late`, color: Corpus.danger };
  if (daysAway === 0) return { text: 'Due today', color: Corpus.warning };
  if (daysAway === 1) return { text: 'Due tomorrow', color: Corpus.warning };
  return { text: `In ${daysAway} days`, color: Corpus.textMuted };
}

export type UpcomingSip = { key: string; name: string; amount: number; date: Date };
const DAY = 86_400_000;

// "Up next": the bills and SIPs due in the next 7 days as a short calendar, each with its date on the left,
// then a line into all bills with what they cost a month.
export default function UpcomingBills({ bills, sips = [], subs, onPress, onSip, onSubs }: { bills: Bill[]; sips?: UpcomingSip[]; subs?: { monthly: number; count: number }; onPress: () => void; onSip?: () => void; onSubs?: () => void }) {
  const active = bills.filter((b) => b.active);
  const today = new Date(new Date().toDateString()).getTime();
  const soonSips = sips
    .map((x) => ({ ...x, daysAway: Math.round((new Date(x.date.toDateString()).getTime() - today) / DAY) }))
    .filter((x) => x.daysAway >= 0 && x.daysAway <= 7);
  const upcoming = upcomingBills(bills, 7).slice(0, 3);
  const total = upcoming.reduce((a, x) => a + x.bill.amount, 0) + soonSips.reduce((a, x) => a + x.amount, 0);
  return (
    <View style={s.wrap}>
      <View style={s.headRow}>
        <Text style={s.heading} accessibilityRole="header">Up next</Text>
        {total > 0 && <Text style={s.headMeta}>{formatINR(total)} going out this week</Text>}
      </View>
      {active.length === 0 ? (
        <View style={s.card}>
          <Tap onPress={onPress} scaleTo={0.99} style={s.row} accessibilityRole="button">
            <IconChip icon="repeat" color={Chip.red} size={38} />
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={s.name}>Add your repeating bills</Text>
              <Text style={s.sub}>Rent, EMIs, phone. Corpus reminds you and sets the money aside.</Text>
            </View>
            <Ionicons name="chevron-forward" size={17} color={Corpus.textFaint} />
          </Tap>
        </View>
      ) : (
        <View style={{ gap: 12 }}>
          {upcoming.length === 0 && soonSips.length === 0 && (
            <View style={[s.card, s.row]}>
              <IconChip icon="checkmark" color={Chip.green} size={38} />
              <Text style={[s.name, { flex: 1 }]}>No bills or SIPs in the next 7 days</Text>
            </View>
          )}
          {upcoming.map(({ bill, daysAway, date: d }) => {
            const w = needsAmount(bill) ? { text: "Enter this month's amount", color: Corpus.warning } : when(daysAway);
            return (
              <Ticket key={bill.id} date={d} tone={daysAway <= 1 ? 'near' : 'bill'} name={bill.name} sub={w.text} subColor={w.color}
                amount={`${bill.variable ? '~' : ''}${formatINR(bill.amount)}`} onPress={onPress} />
            );
          })}
          {soonSips.slice(0, 2).map((x) => (
            <Ticket key={x.key} date={x.date} tone="sip" name={x.name} sub={`SIP, ${when(x.daysAway).text.toLowerCase()}`} amount={formatINR(x.amount)} onPress={onSip ?? onPress} />
          ))}
          {subs && subs.count > 0 && onSubs && (
            <Tap onPress={onSubs} scaleTo={0.98} style={s.foot} accessibilityRole="button">
              <Text style={s.footText}>Subscriptions, {subs.count} plan{subs.count === 1 ? '' : 's'}, {formatINR(subs.monthly)} a month</Text>
              <Ionicons name="chevron-forward" size={15} color={Corpus.textMuted} />
            </Tap>
          )}
          <Tap onPress={onPress} scaleTo={0.98} style={s.foot} accessibilityRole="button">
            <Text style={s.footText}>All bills, {formatINR(monthlyBillsTotal(bills))} a month</Text>
            <Ionicons name="chevron-forward" size={15} color={Corpus.textMuted} />
          </Tap>
        </View>
      )}
    </View>
  );
}

// A ticket stub: the date torn off on the left, what it is and how much on the right
export function Ticket({ date, tone, name, sub, subColor, amount, onPress }: { date: Date; tone: 'bill' | 'near' | 'sip'; name: string; sub: string; subColor?: string; amount: string; onPress: () => void }) {
  // a paper ticket: blue for a bill, peach when it's close, mint for an SIP; the stub in the ticket's strong colour
  const p = PastelBright[tone === 'near' ? 'peach' : tone === 'sip' ? 'mint' : 'sky'];
  return (
    <Tap onPress={onPress} scaleTo={0.985} style={[s.ticket, { backgroundColor: p.bg, borderWidth: 0 }]} accessibilityRole="button" accessibilityLabel={`${name}, ${amount}, ${sub}`}>
      <View style={[s.stub, { backgroundColor: p.icon }]}>
        <Text style={[s.dateDay, { color: Corpus.sheen }]}>{date.getDate()}</Text>
        <Text style={[s.dateMon, { color: Corpus.sheen }]}>{date.toLocaleDateString('en-IN', { month: 'short' })}</Text>
      </View>
      <View style={[s.perf, { borderColor: p.fg, opacity: 0.35 }]} />
      <View style={[s.notch, { top: -7 }]} />
      <View style={[s.notch, { bottom: -7 }]} />
      <View style={s.body}>
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={[s.name, { color: p.fg, fontFamily: Font.displayBold }]} numberOfLines={1}>{name}</Text>
          <Text style={[s.sub, { color: subColor === Corpus.danger ? Corpus.danger : p.fg, opacity: subColor === Corpus.danger ? 1 : 0.8 }]}>{sub}</Text>
        </View>
        <Text style={[s.amount, { color: p.fg }]}>{amount}</Text>
      </View>
    </Tap>
  );
}

const s = StyleSheet.create({
  wrap: { gap: 10 },
  headRow: { flexDirection: 'row', alignItems: 'baseline', paddingHorizontal: 4 },
  heading: { flex: 1, fontSize: Type.h3, fontFamily: Font.displayBold, color: Corpus.text },
  headMeta: { fontSize: Type.small, color: Corpus.textMuted, ...tabular },
  card: { backgroundColor: Corpus.card, borderRadius: 22, padding: 14, gap: 12, borderWidth: StyleSheet.hairlineWidth, borderColor: Corpus.border },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  date: { width: 44, height: 46, borderRadius: 12, backgroundColor: Corpus.cardAlt, alignItems: 'center', justifyContent: 'center' },
  dateDay: { fontSize: Type.title, fontFamily: Font.displayBold, color: Corpus.text, lineHeight: 20, ...tabular },
  dateMon: { fontSize: Type.caption, color: Corpus.textMuted },
  name: { fontSize: Type.label, fontFamily: Font.display, color: Corpus.text },
  sub: { fontSize: Type.small, color: Corpus.textMuted },
  amount: { fontSize: Type.label, fontFamily: Font.displayBold, color: Corpus.text, ...tabular },
  foot: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 6, paddingVertical: 4 },
  ticket: { flexDirection: 'row', alignItems: 'stretch', backgroundColor: Corpus.card, borderRadius: 18, borderWidth: StyleSheet.hairlineWidth, borderColor: Corpus.border, minHeight: 66 },
  stub: { width: 66, alignItems: 'center', justifyContent: 'center', borderTopLeftRadius: 18, borderBottomLeftRadius: 18 },
  perf: { width: 0, borderLeftWidth: 1.5, borderStyle: 'dashed', borderColor: Corpus.textFaint, marginVertical: 10 },
  notch: { position: 'absolute', left: 59, width: 14, height: 14, borderRadius: 7, backgroundColor: Corpus.bg },
  body: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, paddingVertical: 12 },
  footText: { fontSize: Type.body, color: Corpus.textMuted, ...tabular },
});
