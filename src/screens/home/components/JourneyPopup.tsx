import { TAB_BAR_SPACE } from '@/components/GlassTabBar';
import { Tap } from '@/components/ui';
import { Corpus, Font, PastelBright, tabular, Type } from '@/constants/theme';
import { JOURNEY, type JourneyStep } from '@/utils/journey';
import { Ionicons } from '@expo/vector-icons';
import { useSyncExternalStore } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeOut, SlideInDown, SlideOutDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import JourneyCard from './JourneyCard';

// "Later" is remembered for this app session and this step only: the next step pops up again.
// A tiny store, so the chip in the Today header and the pop-up agree on whether it's tucked away.
let laterFor: string | null = null;
const subs = new Set<() => void>();
const set = (v: string | null) => { laterFor = v; subs.forEach((f) => f()); };
export const tourKey = (finished: boolean, current: JourneyStep | null) => (finished ? 'finished' : current?.id ?? 'none');
export function useTourTucked(key: string) {
  const v = useSyncExternalStore((f) => { subs.add(f); return () => { subs.delete(f); }; }, () => laterFor, () => laterFor);
  return { tucked: v === key, tuck: () => set(key), open: () => set(null) };
}

// The tour as a pop-up on Today: the screen dims and the card slides up from the bottom, so it
// can't be missed. Later tucks it away into a chip in the Today header (TourChip) that opens it again,
// so nothing floats over the buttons.
export default function JourneyPopup({ done, index, current, finished, onGo, onSkip, onClose }: {
  done: boolean[]; index: number; current: JourneyStep | null; finished: boolean;
  onGo: (s: JourneyStep) => void; onSkip: (s: JourneyStep) => void; onClose: () => void;
}) {
  const insets = useSafeAreaInsets();
  const { tucked, tuck: later } = useTourTucked(tourKey(finished, current));
  const bottom = TAB_BAR_SPACE + insets.bottom - 6;
  if (tucked) return null;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      <Animated.View entering={FadeIn.duration(250)} exiting={FadeOut.duration(150)} style={[StyleSheet.absoluteFill, { backgroundColor: Corpus.scrim }]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={later} accessibilityLabel="Close for now" />
      </Animated.View>
      <Animated.View entering={SlideInDown.springify().damping(18).stiffness(160)} exiting={SlideOutDown.duration(180)} style={[s.sheet, { bottom }]}>
        <JourneyCard done={done} index={index} current={current} finished={finished}
          onGo={(st) => { later(); onGo(st); }} onSkip={onSkip} onClose={onClose} onLater={finished ? undefined : later} />
      </Animated.View>
    </View>
  );
}

// The tucked tour, as a chip in the Today header: progress while you go, "Tour done" at the end
export function TourChip({ done, finished, current }: { done: boolean[]; finished: boolean; current: JourneyStep | null }) {
  const { tucked, open } = useTourTucked(tourKey(finished, current));
  if (!tucked) return null;
  const p = PastelBright.lilac;
  const n = done.filter(Boolean).length;
  return (
    <Animated.View entering={FadeIn.duration(200)}>
      <Tap onPress={open} scaleTo={0.95} style={[s.pill, { backgroundColor: p.bg }]} accessibilityRole="button"
        accessibilityLabel={finished ? 'Tour done. Open' : `Getting started, ${n} of ${JOURNEY.length} done. Open`}>
        <Ionicons name="compass" size={15} color={p.fg} />
        <Text style={[s.pillText, { color: p.fg }]}>{finished ? 'Tour done' : `Getting started ${n}/${JOURNEY.length}`}</Text>
      </Tap>
    </Animated.View>
  );
}

const s = StyleSheet.create({
  sheet: { position: 'absolute', left: 12, right: 12, shadowColor: Corpus.shadow, shadowOpacity: 1, shadowRadius: 24, shadowOffset: { width: 0, height: 10 }, elevation: 12 },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: 999, paddingHorizontal: 12, minHeight: 32 },
  pillText: { fontSize: Type.body, fontFamily: Font.displayBold, ...tabular },
});
