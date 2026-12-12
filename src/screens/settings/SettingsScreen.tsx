import Jarvy from '@/components/fx/Jarvy';
import { paper } from '@/components/fx/PaperBand';
import { Group, GroupRow, Screen, Segmented, SwitchKnob, Tap } from '@/components/ui';
import { TAB_BAR_SPACE } from '@/components/GlassTabBar';
import { Chip, Corpus, Font, Pastel, Space, tabular, themeChoice, Type } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { useSettings } from '@/hooks/useSettings';
import { useTransactions } from '@/hooks/useTransactions';
import { loggingStreak } from '@/utils/streak';
import { logOut } from '@/services/auth';
import { disableSms, enableSms, shareSupported, smsEnabled, smsSupported } from '@/services/bankSms';
import { saveSettings } from '@/services/settings';
import { setThemeChoice } from '@/services/theme';
import { formatINR, ordinal as dayLabel } from '@/utils/format';
import { WORK_MODES } from '@/utils/onboarding';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, type Href } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import DeleteAccountSheet from './components/DeleteAccountSheet';
import FeedbackSheet from './components/FeedbackSheet';
import NotificationsSheet, { MODES, NOTIFY, quietLabel } from './components/NotificationsSheet';
import ValueSheet, { type ValueKind } from './components/ValueSheet';

// Settings, the way Android and iOS both advise: a short overview where every row shows its current value,
// tap a row to change just that one thing, switches save the moment you flip them, and rarely used groups
// (all the reminder choices) live one level down.
export default function SettingsScreen() {
  const { user } = useAuth();
  const { settings, loading } = useSettings();
  const router = useRouter();
  const [edit, setEdit] = useState<ValueKind | null>(null);
  const [notifs, setNotifs] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [feedback, setFeedback] = useState(false);
  const [smsOn, setSmsOn] = useState(smsEnabled());

  const name = settings.displayName || user?.email?.split('@')[0] || 'You';
  const earn = WORK_MODES.filter((m) => settings.workModes?.includes(m.id)).map((m) => m.title).join(', ') || 'Not set';
  const cycle = settings.cycleStartDay ?? 1;
  const onCount = NOTIFY.filter((n) => settings.notify?.[n.k] !== false).length;
  const mode = MODES.find((m) => m.value === (settings.notifyMode ?? 'all'))!.label;
  const toggleSms = async () => { if (!smsOn) setSmsOn(await enableSms()); else { disableSms(); setSmsOn(false); } };
  const hide = !!settings.hideAmounts;
  const { transactions: tx } = useTransactions('last12Months');
  const streak = loggingStreak(tx);
  const created = user?.metadata?.creationTime ? new Date(user.metadata.creationTime) : null;
  // entries come from the last 12 months, so say so once the account is older than that
  const oldAccount = !!created && Date.now() - created.getTime() > 365 * 86_400_000;
  const since = created ? created.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' }) : 'This year';

  return (
    <Screen title="Settings" tone={BAND} icon="" contentStyle={{ paddingBottom: TAB_BAR_SPACE + 32 }}>
      <Tap onPress={() => setEdit('name')} scaleTo={0.98} style={s.card} accessibilityRole="button" accessibilityLabel={`${name}, Corpus member since ${since}. ${tx.length} entries logged, ${streak.days} day streak. Change your name`}>
        {/* a round notch cut into the corner, with Jarvy sitting in it */}
        <View style={[s.corner, { backgroundColor: paper(BAND).bg }]} pointerEvents="none">
          <View style={s.jar}><Jarvy mood={streak.days > 0 ? 'happy' : 'calm'} level={0.62} color={ink.icon} size={46} /></View>
        </View>
        <View style={s.cardTop}>
          <Text style={s.cardLabel}>Corpus member</Text>
        </View>
        <View style={{ gap: 2 }}>
          <View style={s.nameRow}>
            <Text style={s.name} numberOfLines={1}>{name}</Text>
            <Ionicons name="pencil" size={14} color={ink.fg} />
          </View>
          <Text style={s.email} numberOfLines={1}>{user?.email}</Text>
        </View>
        <View style={s.tear}>
          <View style={[s.notch, { left: -26 }]} />
          <View style={s.dash} />
          <View style={[s.notch, { right: -26 }]} />
        </View>
        <View style={s.facts}>
          <View style={s.fact}><Text style={s.factNum}>{since}</Text><Text style={s.factLabel}>member since</Text></View>
          <View style={s.fact}><Text style={s.factNum}>{tx.length.toLocaleString('en-IN')}</Text><Text style={s.factLabel}>{oldAccount ? 'entries, past year' : 'entries logged'}</Text></View>
          <View style={s.fact}><Text style={s.factNum}>{streak.days ? `${streak.days} ${streak.days === 1 ? 'day' : 'days'}` : 'Start today'}</Text><Text style={s.factLabel}>logging streak</Text></View>
        </View>
      </Tap>

      <Group title="Money">
        <GroupRow icon="wallet" color={Chip.orange} title="Monthly budget" value={loading ? '' : settings.monthlyBudget ? formatINR(settings.monthlyBudget) : 'Not set'} onPress={() => setEdit('budget')} />
        <GroupRow icon="lock-closed" color={Chip.indigo} title="Kept aside" value={loading ? '' : settings.setAside ? formatINR(settings.setAside) : 'None'} onPress={() => setEdit('aside')} />
        <GroupRow icon="calendar" color={Chip.red} title="Month starts on" value={cycle === 1 ? '1st' : `${dayLabel(cycle)}, pay day`} onPress={() => setEdit('cycle')} />
        <GroupRow icon="briefcase" color={Chip.green} title="How you earn" value={earn} onPress={() => router.push('/onboarding' as Href)} />
      </Group>

      {smsSupported ? (
        <Group title="Bank SMS">
          <GroupRow icon="chatbox-ellipses" color={Chip.teal} title="Ask after each payment" subtitle={smsOn ? 'Only bank payment SMS, read on this phone' : 'Off'}
            onPress={toggleSms} chevron={false} right={<SwitchKnob on={smsOn} />} />
          <GroupRow icon="time" color={Chip.gray} title="Waiting bank payments" onPress={() => router.push('/sms-review' as Href)} />
        </Group>
      ) : shareSupported ? (
        <Group title="Bank SMS">
          <GroupRow icon="share" color={Chip.teal} title="Share bank SMS to Corpus" subtitle="Long-press a bank SMS, tap Share, pick Corpus" onPress={() => router.push('/sms-review' as Href)} />
        </Group>
      ) : null}

      <Group title="App">
        <GroupRow icon="notifications" color={Chip.red} title="Notifications" subtitle={`Briefing at ${settings.briefingHour ?? 9} AM, ${settings.quietHours === null ? 'no quiet hours' : `quiet ${quietLabel(settings.quietHours)}`}`} value={(settings.notifyMode ?? 'all') === 'all' ? `${onCount} on` : mode} onPress={() => setNotifs(true)} />
        <View style={s.themeRow}>
          <Text style={s.rowTitle}>Appearance</Text>
          <Segmented options={[{ value: 'system', label: 'Auto' }, { value: 'light', label: 'Light' }, { value: 'dark', label: 'Dark' }] as const} value={themeChoice} onChange={setThemeChoice} />
          <Text style={s.hint}>Auto matches your phone's setting</Text>
        </View>
        <GroupRow icon="eye-off" color={Chip.purple} title="Hide amounts in Invest" subtitle={hide ? 'Shows ₹ •••• instead of amounts' : 'Off'}
          onPress={() => saveSettings({ hideAmounts: !hide }).catch(() => {})} chevron={false} right={<SwitchKnob on={hide} />} />
        <GroupRow icon="cash" color={Chip.green} title="Currency" value="Indian rupee (₹)" />
      </Group>

      <Group title="Help us improve">
        <GroupRow icon="chatbubble-ellipses" color={Chip.pink} title="Send feedback" subtitle="Something broke, an idea, or what you like" onPress={() => setFeedback(true)} />
        <GroupRow icon="compass" color={Chip.purple} title="Restart the tour"
          subtitle={settings.journey?.doneAt ? 'Walk through every screen again, step by step' : 'The getting-started tour is still running on Today'}
          onPress={() => saveSettings({ journey: {}, seenGuides: [] }).then(() => router.push('/' as Href)).catch(() => {})} />
      </Group>

      <Group title="Your data">
        <GroupRow icon="document-text" color={Chip.blue} title="Reports and export" subtitle="Monthly reports and a CSV of every entry" onPress={() => router.push('/reports' as Href)} />
      </Group>

      <Group>
        <GroupRow icon="log-out" color={Chip.gray} title="Sign out" onPress={() => logOut()} chevron={false} />
        <GroupRow icon="trash" color={Chip.red} title="Delete account and data" onPress={() => setShowDelete(true)} chevron={false} />
      </Group>

      <View style={s.stamp}>
        <Text style={s.stampTitle}>Private by design</Text>
        <Text style={s.stampText}>No bank logins. No ads or trackers. Receipts and bank SMS are read on your phone, never uploaded.</Text>
        <Text style={s.version}>Corpus 1.0</Text>
      </View>

      {edit && <ValueSheet kind={edit} settings={settings} onClose={() => setEdit(null)} />}
      {feedback && <FeedbackSheet onClose={() => setFeedback(false)} />}
      {notifs && <NotificationsSheet settings={settings} onClose={() => setNotifs(false)} />}
      <DeleteAccountSheet visible={showDelete} onClose={() => setShowDelete(false)} onExport={() => { setShowDelete(false); router.push('/reports' as Href); }} />
    </Screen>
  );
}

const ink = Pastel.lilac;
// the page band behind the title; the notch in the member card is filled with it so it reads as a cut-out
const BAND = Chip.blue;

const s = StyleSheet.create({
  card: { backgroundColor: ink.bg, borderRadius: 24, padding: 18, gap: 12, overflow: 'hidden' },
  cardTop: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' },
  cardLabel: { fontSize: Type.small, fontFamily: Font.display, color: ink.fg, opacity: 0.8 },
  corner: { position: 'absolute', top: -22, right: -22, width: 96, height: 96, borderRadius: 48, backgroundColor: Corpus.bg, alignItems: 'center', justifyContent: 'center' },
  jar: { marginTop: 18, marginRight: 18, transform: [{ rotate: '8deg' }] },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingRight: 64 },
  name: { fontSize: Type.h1, fontFamily: Font.displayBold, color: ink.fg, letterSpacing: -0.6, flexShrink: 1 },
  email: { fontSize: Type.body, color: ink.fg, opacity: 0.75 },
  tear: { height: 14, justifyContent: 'center' },
  dash: { borderTopWidth: 1.5, borderStyle: 'dashed', borderColor: ink.icon, opacity: 0.6 },
  notch: { position: 'absolute', top: 0, width: 14, height: 14, borderRadius: 7, backgroundColor: Corpus.bg },
  facts: { flexDirection: 'row', gap: 8 },
  fact: { flex: 1, gap: 2 },
  factNum: { fontSize: Type.label, fontFamily: Font.displayBold, color: ink.fg, ...tabular },
  factLabel: { fontSize: Type.small, color: ink.fg, opacity: 0.75 },
  themeRow: { padding: Space.md, gap: 10 },
  rowTitle: { fontSize: Type.input, color: Corpus.text },
  hint: { fontSize: Type.small, color: Corpus.textMuted },
  stamp: { marginTop: Space.sm, borderRadius: 18, borderWidth: 1.5, borderStyle: 'dashed', borderColor: Corpus.border, padding: 16, gap: 6, alignItems: 'center' },
  stampTitle: { fontSize: Type.label, fontFamily: Font.displayBold, color: Corpus.text },
  stampText: { fontSize: Type.small, lineHeight: 17, color: Corpus.textMuted, textAlign: 'center' },
  version: { fontSize: Type.small, color: Corpus.textFaint, textAlign: 'center', marginTop: 2 },
});
