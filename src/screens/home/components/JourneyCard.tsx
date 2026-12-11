import { Tap } from '@/components/ui';
import { Corpus, Font, PastelBright, tabular, Type } from '@/constants/theme';
import { JOURNEY, type JourneyStep } from '@/utils/journey';
import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

// The tour on Today: ten dots joined by a line (done, now, still to come), the step to do now,
// why it matters, and a button that opens the right screen. Optional steps can be skipped.
export default function JourneyCard({ done, index, current, finished, onGo, onSkip, onClose, onLater }: {
  done: boolean[]; index: number; current: JourneyStep | null; finished: boolean;
  onGo: (s: JourneyStep) => void; onSkip: (s: JourneyStep) => void; onClose: () => void; onLater?: () => void;
}) {
  const p = PastelBright.lilac;
  const ink = { color: p.fg };
  return (
    <View style={[s.card, { backgroundColor: p.bg, borderColor: p.fg + '26' }]} accessibilityLabel={finished ? 'Tour finished' : `Step ${index + 1} of ${JOURNEY.length}: ${current?.title}`}>
      <View style={s.head}>
        <View style={[s.badge, { backgroundColor: p.fg }]}><Ionicons name="compass" size={15} color={p.bg} /></View>
        <Text style={[s.kicker, ink]}>{finished ? 'Tour done' : `Getting started, step ${index + 1} of ${JOURNEY.length}`}</Text>
      </View>

      {/* the dots: one per step, joined, so you see the path and where you are on it */}
      <View style={s.dots} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <View style={[s.line, { backgroundColor: p.fg + '26' }]} />
        <View style={[s.lineFill, { backgroundColor: p.fg, width: `${(Math.max(0, finished ? JOURNEY.length - 1 : index) / (JOURNEY.length - 1)) * 96}%` }]} />
        {JOURNEY.map((st, i) => {
          const isNow = i === index;
          return (
            <View key={st.id} style={[s.dot, { borderColor: p.fg, backgroundColor: done[i] ? p.fg : p.bg }, isNow && [s.dotNow, { borderColor: p.icon }]]}>
              {done[i] && <Ionicons name="checkmark" size={9} color={p.bg} />}
            </View>
          );
        })}
      </View>

      {finished ? (
        <>
          <Text style={[s.title, ink]}>You have explored all of Corpus</Text>
          <Text style={[s.why, ink]}>Every screen is set up. From here, a spend a day keeps it all right.</Text>
          <Tap onPress={onClose} scaleTo={0.96} style={[s.go, { backgroundColor: p.fg }]} accessibilityRole="button">
            <Text style={[s.goText, { color: p.bg }]}>Close the tour</Text>
          </Tap>
        </>
      ) : current ? (
        <>
          <Text style={[s.title, ink]}>{current.title}</Text>
          <Text style={[s.why, ink]}>{current.why}</Text>
          <View style={s.actions}>
            <Tap onPress={() => onGo(current)} scaleTo={0.96} style={[s.go, { backgroundColor: p.fg }]} accessibilityRole="button">
              <Text style={[s.goText, { color: p.bg }]}>{current.go}</Text>
              <Ionicons name="arrow-forward" size={14} color={p.bg} />
            </Tap>
            {current.optional && (
              <Pressable onPress={() => onSkip(current)} hitSlop={8} accessibilityRole="button" accessibilityLabel={`Skip: ${current.title}`}>
                <Text style={[s.skip, ink]}>Not for me</Text>
              </Pressable>
            )}
            <View style={{ flex: 1 }} />
            {onLater && (
              <Pressable onPress={onLater} hitSlop={8} accessibilityRole="button" accessibilityLabel="Later. Hide this for now">
                <Text style={[s.skip, ink]}>Later</Text>
              </Pressable>
            )}
          </View>
        </>
      ) : null}
    </View>
  );
}

const s = StyleSheet.create({
  card: { borderRadius: 26, padding: 18, gap: 10, borderWidth: 1 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  badge: { width: 28, height: 28, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  kicker: { flex: 1, fontSize: Type.small, fontFamily: Font.display, opacity: 0.85, ...tabular },
  dots: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', height: 22, marginVertical: 2 },
  line: { position: 'absolute', left: 6, right: 6, height: 2, borderRadius: 1 },
  lineFill: { position: 'absolute', left: 6, height: 2, borderRadius: 1 },
  dot: { width: 14, height: 14, borderRadius: 7, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  dotNow: { width: 20, height: 20, borderRadius: 10, borderWidth: 3 },
  title: { fontSize: Type.title, fontFamily: Font.displayBold },
  why: { fontSize: Type.body, lineHeight: 19, opacity: 0.9 },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 16, marginTop: 2 },
  go: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', borderRadius: 999, paddingHorizontal: 16, paddingVertical: 9 },
  goText: { fontSize: Type.body, fontFamily: Font.displayBold },
  skip: { fontSize: Type.body, fontFamily: Font.display, opacity: 0.8, color: Corpus.text },
});
