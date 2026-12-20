import { Tap } from '@/components/ui';
import { Font, PastelBright, Type } from '@/constants/theme';
import { useSettings } from '@/hooks/useSettings';
import { saveSettings } from '@/services/settings';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

type Line = { icon: keyof typeof Ionicons.glyphMap; text: string };

// What each screen is for, in a few plain lines. Shown the first time someone opens the screen,
// gone for good once they tap Got it (Settings can bring them all back).
export const GUIDES: Record<string, { title: string; lines: Line[] }> = {
  today: { title: 'This is Today', lines: [
    { icon: 'beaker-outline', text: 'The jar is this month\'s money. Above the dashed line you are fine, below it slow down. Next to it: what you can spend today.' },
    { icon: 'add-circle-outline', text: 'Add spend logs money going out in a few taps. Can I afford it? checks a purchase first.' },
    { icon: 'apps-outline', text: 'Your money and Bills and EMIs below show where your money sits and what is due. Tap any card for more.' },
  ] },
  add: { title: 'Add money in or out', lines: [
    { icon: 'swap-vertical-outline', text: 'Pick Spent or Money in, type the amount, then the category.' },
    { icon: 'wallet-outline', text: 'Paid from: cash, bank or card, so that balance moves with it.' },
    { icon: 'chatbox-ellipses-outline', text: 'Paste a bank SMS or scan a receipt to fill it in for you.' },
  ] },
  insights: { title: 'Where your money went', lines: [
    { icon: 'stats-chart-outline', text: 'The top card shows this month so far, against last month.' },
    { icon: 'albums-outline', text: 'Overview, Spending, Income and Trends go deeper. Tap a month pill to look back.' },
    { icon: 'pie-chart-outline', text: 'Tap a category ring to see every spend in it.' },
  ] },
  bills: { title: 'Everything that repeats', lines: [
    { icon: 'receipt-outline', text: 'Rent, EMIs, recharges, subscriptions and credit cards, all in one place.' },
    { icon: 'notifications-outline', text: 'Corpus reminds you before each due date and keeps that money aside until it is paid.' },
    { icon: 'calculator-outline', text: 'Tap Add, then EMI or Loan, to set up a loan with its interest. Credit card adds a card.' },
  ] },
  budgets: { title: 'Limits that keep you on track', lines: [
    { icon: 'wallet-outline', text: 'Set one monthly budget, or a limit for each category.' },
    { icon: 'radio-button-on-outline', text: 'The rings show how much is used against how far the month has gone.' },
    { icon: 'create-outline', text: 'Tap a tile to change its limit.' },
  ] },
  jars: { title: 'Money kept for a goal', lines: [
    { icon: 'flask-outline', text: 'One jar per goal: an emergency fund, a trip, tax.' },
    { icon: 'flag-outline', text: 'Give it a goal and a date, and Corpus works out how much to add each month.' },
    { icon: 'trending-up-outline', text: 'Investments can count toward a jar too.' },
  ] },
  accounts: { title: 'Where your money sits', lines: [
    { icon: 'card-outline', text: 'Add your cash, bank, wallet and credit cards.' },
    { icon: 'swap-horizontal-outline', text: 'Pick one when you log a spend, and its balance moves.' },
    { icon: 'refresh-outline', text: 'Once a week, check your bank app and update the balances here.' },
  ] },
  people: { title: 'Money with friends and family', lines: [
    { icon: 'people-outline', text: 'Note what you lent or borrowed, with a date to pay back if there is one.' },
    { icon: 'alarm-outline', text: 'Corpus reminds you when it is due.' },
    { icon: 'checkmark-done-outline', text: 'Settle it in full or in parts when the money moves.' },
  ] },
  income: { title: 'Where your money comes from', lines: [
    { icon: 'briefcase-outline', text: 'Add each source: salary, freelance work, rent.' },
    { icon: 'arrow-down-circle-outline', text: 'Tap Got paid when money arrives and pick the account it went into.' },
    { icon: 'analytics-outline', text: 'Corpus learns your usual month and tells you what is still to come.' },
  ] },
  networth: { title: 'All you own, minus all you owe', lines: [
    { icon: 'layers-outline', text: 'Accounts, investments, gold and property, minus loans and card dues.' },
    { icon: 'home-outline', text: 'Tap Add for things Corpus cannot see, like a house, a car or gold.' },
    { icon: 'trending-up-outline', text: 'The line shows how it changes month to month.' },
  ] },
  invest: { title: 'Your investments', lines: [
    { icon: 'search-outline', text: 'Search stocks and funds, or paste your holdings from your broker.' },
    { icon: 'pulse-outline', text: 'Prices update live, and each SIP is checked every month.' },
    { icon: 'add-outline', text: 'Add an FD, PPF, EPF or gold by hand.' },
  ] },
};

const STEP_OF: Record<string, string> = { add: 'spend', accounts: 'account', income: 'income', bills: 'bill', budgets: 'budget', jars: 'jar', people: 'people', invest: 'invest' };

// One guide per screen, part of the getting-started tour. Screens where you add something keep it
// until the first entry exists (done), with a button that starts that entry. Screens you only look at
// (Insights, Net worth) keep a Got it. People and Invest can be skipped. Nothing shows once the tour is closed.
export default function ScreenGuide({ id, done, action, optional }: {
  id: keyof typeof GUIDES; done?: boolean; action?: { label: string; onPress: () => void }; optional?: boolean;
}) {
  const { settings, loading } = useSettings();
  const [closed, setClosed] = useState(false);
  const g = GUIDES[id];
  const j = settings.journey ?? {};
  const step = STEP_OF[id];
  const lookOnly = done === undefined;
  if (loading || closed || !g || j.doneAt || done || (step && j.skipped?.includes(step))) return null;
  if (lookOnly && (settings.seenGuides ?? []).includes(id)) return null;
  const p = PastelBright.lilac;
  const gotIt = () => {
    setClosed(true);
    saveSettings({ seenGuides: [...(settings.seenGuides ?? []), id] }).catch(() => {});
  };
  const skip = () => {
    setClosed(true);
    if (step) saveSettings({ journey: { ...j, skipped: [...(j.skipped ?? []), step] } }).catch(() => {});
  };
  return (
    <View style={[s.card, { backgroundColor: p.bg, borderColor: p.fg + '26' }]} accessibilityRole="summary">
      <View style={s.head}>
        <View style={[s.badge, { backgroundColor: p.fg }]}><Ionicons name="compass" size={15} color={p.bg} /></View>
        <View style={{ flex: 1 }}>
          <Text style={[s.kicker, { color: p.fg }]}>{lookOnly ? 'New here?' : 'Getting started'}</Text>
          <Text style={[s.title, { color: p.fg }]}>{g.title}</Text>
        </View>
      </View>
      {g.lines.map((l) => (
        <View key={l.text} style={s.line}>
          <Ionicons name={l.icon} size={16} color={p.icon} style={{ marginTop: 1 }} />
          <Text style={[s.text, { color: p.fg }]}>{l.text}</Text>
        </View>
      ))}
      <View style={s.actions}>
        {action ? (
          <Tap onPress={action.onPress} scaleTo={0.96} style={[s.btn, { backgroundColor: p.fg }]} accessibilityRole="button">
            <Ionicons name="add" size={16} color={p.bg} />
            <Text style={[s.btnText, { color: p.bg }]}>{action.label}</Text>
          </Tap>
        ) : lookOnly ? (
          <Tap onPress={gotIt} scaleTo={0.96} style={[s.btn, { backgroundColor: p.fg }]} accessibilityRole="button" accessibilityLabel="Got it, hide this guide">
            <Text style={[s.btnText, { color: p.bg }]}>Got it</Text>
          </Tap>
        ) : null}
        {optional && (
          <Tap onPress={skip} scaleTo={0.96} style={s.skipBtn} accessibilityRole="button" accessibilityLabel={`Not for me: ${g.title}`}>
            <Text style={[s.skipText, { color: p.fg }]}>Not for me</Text>
          </Tap>
        )}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  card: { borderRadius: 22, padding: 16, gap: 10, borderWidth: 1 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  badge: { width: 30, height: 30, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  kicker: { fontSize: Type.small, opacity: 0.75 },
  title: { fontSize: Type.title, fontFamily: Font.displayBold },
  line: { flexDirection: 'row', gap: 10, paddingRight: 4 },
  text: { flex: 1, fontSize: Type.body, lineHeight: 19 },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 2 },
  btn: { flexDirection: 'row', alignItems: 'center', gap: 5, alignSelf: 'flex-start', borderRadius: 999, paddingHorizontal: 16, paddingVertical: 9 },
  btnText: { fontSize: Type.body, fontFamily: Font.displayBold },
  skipBtn: { paddingVertical: 8 },
  skipText: { fontSize: Type.body, fontFamily: Font.display, opacity: 0.8 },
});
