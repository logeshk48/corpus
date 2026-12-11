import { Button, Group, GroupRow, IconChip, Screen, Tap } from '@/components/ui';
import ScreenGuide from '@/components/ScreenGuide';
import BezelRing from '@/components/charts/BezelRing';
import Orbits from '@/components/fx/Orbits';
import { askWeb } from '@/services/confirm';
import { Chip, Corpus, PastelBright } from '@/constants/theme';
import { useToast } from '@/context/ToastContext';
import { useBills } from '@/hooks/useBills';
import { useEntrance } from '@/hooks/useEntrance';
import { useIous } from '@/hooks/useIous';
import { useSettings } from '@/hooks/useSettings';
import { useTween } from '@/hooks/useTween';
import { addIou, deleteIou, payInterest, repay, reopen, updateIou } from '@/services/ious';
import { addChain } from '@/services/iousChain';
import type { Iou, NewIou } from '@/types/iou';
import { chainNudges, debtSummary } from '@/utils/debts';
import { formatINR } from '@/utils/format';
import { ageLabel, allocatePayment, byPerson, givingSummary, knownPeople, reminderText, remaining, totals, whatsappUrl, type PersonSummary } from '@/utils/iou';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, type Href } from 'expo-router';
import { useMemo, useState } from 'react';
import { Alert, Linking, Platform, Pressable, Share, Text, View } from 'react-native';
import Avatar from './components/Avatar';
import IouSheet, { type IouSheetMode } from './components/IouSheet';
import PersonSheet from './components/PersonSheet';
import { styles } from './IousScreen.styles';

const shortDate = (iso: string) => new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });

function confirm(title: string, message: string, onYes: () => void) {
  if (Platform.OS === 'web') askWeb(`${title}\n\n${message}`).then((y) => { if (y) onYes(); });
  else Alert.alert(title, message, [{ text: 'Cancel', style: 'cancel' }, { text: 'Yes', style: 'destructive', onPress: onYes }]);
}

export default function IousScreen() {
  const router = useRouter();
  const { showToast } = useToast();
  const { ious, loading } = useIous();
  const { bills } = useBills();
  const { settings } = useSettings();
  const phones = settings.phones ?? {};
  const [mode, setMode] = useState<IouSheetMode | null>(null);
  const [personKey, setPersonKey] = useState<string | null>(null);
  const [showSettled, setShowSettled] = useState(false);
  const [allGifts, setAllGifts] = useState(false);

  const people = useMemo(() => byPerson(ious), [ious]);
  const owesYou = people.filter((p) => p.open.length > 0 && p.net >= 0);
  const youOwe = people.filter((p) => p.open.length > 0 && p.net < 0);
  const settled = people.filter((p) => p.open.length === 0);
  const { toGet, toPay } = totals(people);
  const debts = useMemo(() => debtSummary(ious, bills), [ious, bills]);
  const nudges = useMemo(() => chainNudges(ious), [ious]);
  const giving = useMemo(() => givingSummary(ious), [ious]);
  const byId = useMemo(() => new Map(ious.map((i) => [i.id, i])), [ious]);
  const person = personKey ? people.find((p) => p.key === personKey) : undefined;
  const t = useEntrance(800, loading);
  const getV = useTween(loading ? 0 : toGet);
  const payV = useTween(loading ? 0 : toPay);

  const run = async (fn: () => Promise<unknown>, ok: string) => {
    try { await fn(); showToast({ message: ok, celebrate: /^(Settled|All settled)/.test(ok) }); setMode(null); }
    catch (e) { console.error(e); showToast({ message: 'That didn’t save. Try again.' }); }
  };
  const save = (iou: NewIou) => run(() => addIou(iou), iou.direction === 'lent' ? `${iou.person} owes you ${formatINR(iou.amount)}` : `You owe ${iou.person} ${formatINR(iou.amount)}`);
  const payPerson = (openList: Iou[], amount: number) => {
    const { parts } = allocatePayment(openList, amount);
    return run(() => Promise.all(parts.map((x) => repay(x.iou, x.amount))), `${formatINR(amount)} recorded`);
  };
  const doPayInterest = (iou: Iou, amount: number) => run(() => payInterest(iou, amount), `Interest ${formatINR(amount)} recorded`);
  const setReminder = (i: Iou, days: number) => {
    const at = days ? new Date(Date.now() + days * 86_400_000).toISOString() : undefined;
    return run(() => updateIou(i.id, { remindAt: at }), days ? `Reminder set for ${shortDate(at!)}` : 'Reminder off');
  };
  const update = (id: string, changes: Partial<NewIou>) => run(() => updateIou(id, changes), 'Saved');
  const saveChain = (borrowed: NewIou, lent: NewIou) => run(() => addChain(borrowed, lent), `Linked: ${borrowed.person} to you to ${lent.person}`);
  const doRepay = (iou: Iou, amount: number) => run(() => repay(iou, amount), amount >= remaining(iou) ? 'Settled' : `${formatINR(amount)} recorded`);
  const settleAll = (p: PersonSummary) =>
    confirm(`Settle up with ${p.person}?`, `Marks all ${p.open.length} open entries as paid back.`, () =>
      run(() => Promise.all(p.open.map((i) => repay(i, remaining(i)))), `All settled with ${p.person}`));
  const remove = (i: Iou) =>
    confirm('Delete this entry?', `${formatINR(i.amount)}${i.note ? ` for ${i.note}` : ''}. This can’t be undone.`, () => run(() => deleteIou(i.id), 'Deleted'));

  const remind = async (p: PersonSummary) => {
    const message = reminderText(p, settings.upiId);
    const phone = phones[p.key];
    if (phone) return Linking.openURL(whatsappUrl(phone, message));
    try {
      if (Platform.OS === 'web' && navigator.clipboard && !navigator.share) {
        await navigator.clipboard.writeText(message);
        showToast({ message: 'Reminder copied. Paste it in WhatsApp' });
      } else await Share.share({ message });
    } catch { /* share sheet closed */ }
  };

  const personRow = (p: PersonSummary) => {
    const owe = p.net < 0;
    return (
      <Pressable key={p.key} onPress={() => setPersonKey(p.key)} style={({ pressed }) => [styles.row, pressed && { backgroundColor: Corpus.cardAlt }]} accessibilityRole="button"
        accessibilityLabel={`${p.person}, ${p.net > 0 ? `owes you ${formatINR(p.net)}` : owe ? `you owe ${formatINR(-p.net)}` : p.open.length ? 'evens out' : 'settled'}${p.overdue ? ', overdue' : ''}`}>
        <Avatar name={p.person} />
        <View style={styles.rowBody}>
          <Text style={styles.name} numberOfLines={1}>{p.person}</Text>
          {p.overdue ? (
            <View style={styles.metaRow}>
              <Ionicons name="alert-circle" size={13} color={Corpus.danger} />
              <Text style={[styles.meta, { color: Corpus.danger }]}>Overdue</Text>
            </View>
          ) : (
            <Text style={styles.meta}>{p.oldestOpen ? `Opened ${ageLabel(p.oldestOpen)}` : `${p.settled.length} settled`}</Text>
          )}
        </View>
        <Text style={[styles.amount, { color: p.open.length === 0 ? Corpus.textMuted : p.net > 0 ? Corpus.income : owe ? Corpus.warning : Corpus.textMuted }]}>
          {p.open.length === 0 ? 'Settled' : p.net === 0 ? '₹0' : formatINR(Math.abs(p.net))}
        </Text>
        <Ionicons name="chevron-forward" size={16} color={Corpus.textFaint} />
      </Pressable>
    );
  };

  // An open IOU as a paper slip: mint when they owe you, peach when you owe them. The avatar sits on a
  // tear-off stub; the amount is large; an overdue one gets a red stamp.
  const slip = (p: PersonSummary, i: number) => {
    const owe = p.net < 0;
    const t2 = PastelBright[owe ? 'peach' : 'mint'];
    return (
      <Tap key={p.key} onPress={() => setPersonKey(p.key)} scaleTo={0.98} style={[styles.slip, { backgroundColor: t2.bg, transform: [{ rotate: `${i % 2 ? 0.6 : -0.6}deg` }] }]}
        accessibilityRole="button" accessibilityLabel={`${p.person}, ${owe ? `you owe ${formatINR(-p.net)}` : `owes you ${formatINR(p.net)}`}${p.overdue ? ', overdue' : ''}`}>
        <View style={styles.slipStub}><Avatar name={p.person} size={40} /></View>
        <View style={[styles.slipPerf, { borderColor: t2.icon }]} />
        <View style={[styles.slipNotch, { top: -8 }]} />
        <View style={[styles.slipNotch, { bottom: -8 }]} />
        <View style={styles.slipBody}>
          <Text style={[styles.slipLabel, { color: t2.fg }]}>{owe ? 'IOU to' : 'IOU from'}</Text>
          <Text style={[styles.slipName, { color: t2.fg }]} numberOfLines={1}>{p.person}</Text>
          {p.overdue
            ? <View style={styles.stamp}><Text style={styles.stampText}>Overdue</Text></View>
            : <Text style={[styles.slipMeta, { color: t2.fg }]}>{p.oldestOpen ? `Opened ${ageLabel(p.oldestOpen)}` : ''}</Text>}
        </View>
        <Text style={[styles.slipAmount, { color: t2.fg }]}>{formatINR(Math.abs(p.net))}</Text>
      </Tap>
    );
  };

  const total = toGet + toPay;
  const net = toGet - toPay;
  const hp = PastelBright.sky; // the headline's paper (the band is rose)
  const openPeople = owesYou.length + youOwe.length;
  const overdueCount = [...owesYou, ...youOwe].filter((p) => p.overdue).length;

  return (
    <>
      <Screen title="People" subtitle="Money you lent and borrowed" right={<Button size="sm" icon="add" label="Add" onPress={() => setMode({ kind: 'new' })} />}>
        {!loading && <ScreenGuide id="people" optional done={ious.length > 0} action={{ label: 'Add money lent or borrowed', onPress: () => setMode({ kind: 'new' }) }} />}
        {loading ? (
          <View style={{ gap: 14 }} accessibilityLabel="Loading" accessibilityState={{ busy: true }}>
            <View style={[styles.skel, { height: 150 }]} />
            <View style={[styles.skel, { height: 200 }]} />
          </View>
        ) : ious.length === 0 && debts.total === 0 ? (
          <View style={styles.empty}>
            <IconChip icon="people" color={Chip.indigo} size={44} />
            <Text style={styles.emptyTitle}>Nobody owes anybody</Text>
            <Text style={styles.emptyText}>Paid for a friend’s dinner or borrowed from a flatmate? Note it here and Corpus reminds you when it’s due.</Text>
            <Button label="Add the first one" icon="add" onPress={() => setMode({ kind: 'new' })} style={{ alignSelf: 'stretch', marginTop: 6 }} />
          </View>
        ) : (
          <>
            {/* the headline in the Today design: sky paper, orbit lines, the net like a price tag,
                three bezel rings (get back, owe, overdue) */}
            {(toGet > 0 || toPay > 0) && (
              <View style={[styles.summary, { backgroundColor: hp.bg }]} accessible accessibilityLabel={`You'll get back ${formatINR(toGet)}. You owe ${formatINR(toPay)}.`}>
                <Orbits ink={hp.fg} body={hp.icon} turn={2.55} />
                <View style={styles.heroHead}>
                  <Text style={[styles.sideLabel, { color: hp.fg }]}>All in</Text>
                  <View style={[styles.heroPill, { backgroundColor: overdueCount > 0 ? Corpus.danger : hp.fg }]}>
                    <Ionicons name={overdueCount > 0 ? 'alert-circle' : 'people'} size={12} color={overdueCount > 0 ? Corpus.onGold : hp.bg} />
                    <Text style={[styles.heroPillText, { color: overdueCount > 0 ? Corpus.onGold : hp.bg }]}>{overdueCount > 0 ? `${overdueCount} overdue` : `${openPeople} ${openPeople === 1 ? 'person' : 'people'}`}</Text>
                  </View>
                </View>
                {net === 0 ? (
                  <Text style={[styles.headBig, { color: hp.fg }]}>All square</Text>
                ) : (
                  <View style={styles.heroFigure}>
                    <Text style={[styles.heroRupee, { color: hp.fg }]}>₹</Text>
                    <Text style={[styles.headBig, { color: hp.fg }]} numberOfLines={1}>{formatINR(Math.round(Math.abs(getV - payV))).replace('₹', '')}</Text>
                    <Text style={[styles.soft, { color: hp.fg }]}>{net > 0 ? 'coming back' : 'to pay back'}</Text>
                  </View>
                )}
                <View style={styles.heroRings}>
                  <View style={styles.heroRingCol}>
                    <BezelRing frac={total ? toGet / total : 0} t={t} color={hp.fg} track={hp.fg + '17'} center={`${total ? Math.round((toGet / total) * 100) : 0}%`} />
                    <Text style={[styles.heroRingLabel, { color: hp.fg }]}>You'll get back</Text>
                    <Text style={[styles.heroRingSub, { color: hp.fg }]} numberOfLines={1}>{formatINR(toGet)}</Text>
                  </View>
                  <View style={styles.heroRingCol}>
                    <BezelRing frac={total ? toPay / total : 0} t={t} color={toPay > 0 ? Corpus.warning : hp.icon} track={hp.fg + '17'} center={`${total ? Math.round((toPay / total) * 100) : 0}%`} />
                    <Text style={[styles.heroRingLabel, { color: hp.fg }]}>You owe</Text>
                    <Text style={[styles.heroRingSub, { color: hp.fg }]} numberOfLines={1}>{formatINR(toPay)}</Text>
                  </View>
                  <View style={styles.heroRingCol}>
                    <BezelRing frac={openPeople ? overdueCount / openPeople : 0} t={t} color={overdueCount > 0 ? Corpus.danger : hp.fg + 'A6'} track={hp.fg + '17'} center={`${overdueCount}/${openPeople}`} />
                    <Text style={[styles.heroRingLabel, { color: hp.fg }]}>Overdue</Text>
                    <Text style={[styles.heroRingSub, { color: hp.fg }]} numberOfLines={1}>{overdueCount ? 'past their date' : 'none late'}</Text>
                  </View>
                </View>
              </View>
            )}

            {nudges.map((n) => (
              <View key={n.borrowed.id} style={styles.nudge}>
                <IconChip icon="git-branch" color={Chip.orange} size={34} />
                <View style={{ flex: 1, gap: 4 }}>
                  <Text style={styles.nudgeTitle}>Repay {n.borrowed.person} {formatINR(n.repayNow)}</Text>
                  <Text style={styles.nudgeText}>{n.lent.person} paid you back {formatINR(n.receivedBack)} of the {formatINR(n.lent.amount)} that came from {n.borrowed.person}.</Text>
                  <Button size="sm" icon="checkmark" label={`I repaid ${formatINR(n.repayNow)}`} onPress={() => doRepay(n.borrowed, n.repayNow)} style={{ alignSelf: 'flex-start', marginTop: 4 }} />
                </View>
              </View>
            ))}

            {owesYou.length > 0 && <View style={styles.slips}><Text style={styles.section} accessibilityRole="header">Owes you</Text>{owesYou.map((p, i) => slip(p, i))}</View>}
            {youOwe.length > 0 && <View style={styles.slips}><Text style={styles.section} accessibilityRole="header">You owe</Text>{youOwe.map((p, i) => slip(p, i))}</View>}

            {debts.total > 0 && (
              <Group>
                <GroupRow icon="mci:bank-transfer-out" color={Chip.red} title="All your debts" subtitle="Loans, EMIs and cards, with a payoff plan" value={formatINR(debts.total)} onPress={() => router.push('/debts' as Href)} />
              </Group>
            )}

            {giving.items.length > 0 && (
              <View style={{ gap: 6 }}>
                <Group animate title="Support and gifts" action={giving.items.length > 4 ? (allGifts ? 'Less' : 'See all') : undefined} onAction={() => setAllGifts(!allGifts)}>
                  {giving.items.slice(0, allGifts ? 30 : 4).map((g) => (
                    <GroupRow
                      key={g.id}
                      icon={g.kind === 'gift' ? 'gift' : 'heart'}
                      color={g.kind === 'gift' ? Chip.pink : Chip.purple}
                      title={`${g.direction === 'lent' ? 'To' : 'From'} ${g.person}`}
                      subtitle={`${g.note ? `${g.note}, ` : ''}${shortDate(g.date)}`}
                      value={formatINR(g.amount)}
                      valueColor={Corpus.text}
                      onPress={() => setMode({ kind: 'edit', iou: g })}
                    />
                  ))}
                </Group>
                <Text style={styles.foot}>
                  {formatINR(giving.givenThisYear)} given this year{giving.receivedThisYear ? `, ${formatINR(giving.receivedThisYear)} received` : ''}
                </Text>
              </View>
            )}

            {settled.length > 0 && (
              <Group animate title="Settled" action={showSettled ? 'Hide' : `Show ${settled.length}`} onAction={() => setShowSettled(!showSettled)}>
                {showSettled ? settled.map(personRow) : [<GroupRow key="hint" icon="checkmark-done" color={Chip.green} title={`${settled.length} ${settled.length === 1 ? 'person' : 'people'} all square`} onPress={() => setShowSettled(true)} />]}
              </Group>
            )}
          </>
        )}
      </Screen>

      {person && (
        <PersonSheet
          p={person}
          byId={byId}
          onClose={() => setPersonKey(null)}
          onMode={setMode}
          onRepay={doRepay}
          onReopen={(i) => run(() => reopen(i), 'Reopened')}
          onReminder={setReminder}
          onDelete={remove}
          onSettleAll={() => settleAll(person)}
          onRemind={() => remind(person)}
        />
      )}
      {mode && (
        <IouSheet mode={mode} people={knownPeople(ious)} ious={ious} onClose={() => setMode(null)} onSave={save} onSaveChain={saveChain} onRepay={doRepay}
          onPayPerson={payPerson} onPayInterest={doPayInterest} onUpdate={update} onDelete={(i) => { setMode(null); remove(i); }} />
      )}
    </>
  );
}
