import { TAB_BAR_SPACE } from '@/components/GlassTabBar';
import { Tap } from '@/components/ui';
import { Corpus, Font, PastelBright, tabular, Type } from '@/constants/theme';
import { JOURNEY, type JourneyStep } from '@/utils/journey';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeOut, SlideInDown, SlideOutDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import JourneyCard from './JourneyCard';

// "Later" is remembered for this app session and this step only: the next step pops up again
let laterFor: string | null = null;

// The tour as a pop-up on Today: the screen dims and the card slides up from the bottom, so it
// can't be missed. Later tucks it into a small pill above the tab bar that opens it again.
export default function JourneyPopup({ done, index, current, finished, onGo, onSkip, onClose }: {
  done: boolean[]; index: number; current: JourneyStep | null; finished: boolean;
  onGo: (s: JourneyStep) => void; onSkip: (s: JourneyStep) => void; onClose: () => void;
}) {
  const insets = useSafeAreaInsets();
  const key = finished ? 'finished' : current?.id ?? 'none';
  const [, rerender] = useState(0);
  const open = laterFor !== key;
  const later = () => { laterFor = key; rerender((n) => n + 1); };
  const reopen = () => { laterFor = null; rerender((n) => n + 1); };
  const bottom = TAB_BAR_SPACE + insets.bottom - 6;
  const p = PastelBright.lilac;

  if (!open) {
    return (
      <Animated.View entering={FadeIn.duration(200)} style={[s.pillWrap, { bottom: bottom + 8 }]} pointerEvents="box-none">
        <Tap onPress={reopen} scaleTo={0.95} style={[s.pill, { backgroundColor: p.fg }]} accessibilityRole="button" accessibilityLabel={`Getting started, ${done.filter(Boolean).length} of ${JOURNEY.length} done. Open`}>
          <Ionicons name="compass" size={15} color={p.bg} />
          <Text style={[s.pillText, { color: p.bg }]}>Getting started {done.filter(Boolean).length}/{JOURNEY.length}</Text>
        </Tap>
      </Animated.View>
    );
  }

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

const s = StyleSheet.create({
  sheet: { position: 'absolute', left: 12, right: 12, shadowColor: Corpus.shadow, shadowOpacity: 1, shadowRadius: 24, shadowOffset: { width: 0, height: 10 }, elevation: 12 },
  pillWrap: { position: 'absolute', right: 16 },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 9, shadowColor: Corpus.shadow, shadowOpacity: 1, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 6 },
  pillText: { fontSize: Type.body, fontFamily: Font.displayBold, ...tabular },
});
