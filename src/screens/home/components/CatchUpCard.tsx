import { Tap } from '@/components/ui';
import { Corpus, Font, PastelBright, Type } from '@/constants/theme';
import MoneyArt from './MoneyArt';
import type { CatchUp } from '@/utils/catchUp';
import { StyleSheet, Text, View } from 'react-native';

// Missing a few days is the top reason people quit trackers: they feel behind and delete the app.
// No guilt, no streak, just an easy way back in.
export default function CatchUpCard({ data, onPress }: { data: CatchUp; onPress: () => void }) {
  const t = PastelBright.butter;
  const since = data.lastLogged
    ? data.missedDays <= 6
      ? data.lastLogged.toLocaleDateString('en-IN', { weekday: 'long' })
      : data.lastLogged.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
    : '';
  return (
    <Tap onPress={onPress} scaleTo={0.98} style={[needStyles.card, needStyles.paper, { backgroundColor: t.bg }]} accessibilityRole="button" accessibilityLabel={`Nothing logged since ${since}. Catch up`}>
      <View style={needStyles.art} pointerEvents="none"><MoneyArt kind="notebook" t={t} size={92} /></View>
      <View style={{ flex: 1, gap: 2, paddingRight: 56 }}>
        <Text style={[needStyles.title, { color: t.fg }]}>Last entry {since}</Text>
        <Text style={[needStyles.text, { color: t.fg, opacity: 0.8 }]}>Add what you remember. A rough amount beats a gap.</Text>
        <View style={[needStyles.btn, { backgroundColor: t.fg, alignSelf: 'flex-start', marginTop: 8 }]}><Text style={[needStyles.btnText, { color: t.bg }]}>Catch up</Text></View>
      </View>
    </Tap>
  );
}

// Shared look for the cards under "Needs you": icon, what it is, one action
export const needStyles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: Corpus.card, borderRadius: 22, padding: 14, borderWidth: StyleSheet.hairlineWidth, borderColor: Corpus.border },
  title: { fontSize: Type.label, fontFamily: Font.display, color: Corpus.text },
  text: { fontSize: Type.body, color: Corpus.textMuted, lineHeight: 18 },
  btn: { paddingHorizontal: 14, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center', backgroundColor: Corpus.text },
  btnText: { fontSize: Type.body, fontFamily: Font.display, color: Corpus.bg },
  // a need on bright paper, with its picture peeking in from the corner
  paper: { borderWidth: 0, borderRadius: 24, overflow: 'hidden', padding: 16 },
  art: { position: 'absolute', top: -10, right: -16, transform: [{ rotate: '8deg' }] },
});
