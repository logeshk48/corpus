import { Corpus, PastelBright, Type } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, type Href } from 'expo-router';
import { useJourneyNext } from '@/utils/journeyStore';
import type { BottomTabBarProps } from 'expo-router/build/react-navigation/bottom-tabs';
import { AccessibilityInfo, Platform, StyleSheet, Text, View } from 'react-native';
import { useEffect, useState } from 'react';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import { Spring } from '@/constants/motion';
import Tap from '@/components/ui/Tap';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

// Floating "liquid glass" tab bar, Apple iOS 26 style: a capsule of tabs + a separate round Ask button.
const TABS: Record<string, { label: string; icon: keyof typeof Ionicons.glyphMap; on: keyof typeof Ionicons.glyphMap }> = {
  index: { label: 'Today', icon: 'home-outline', on: 'home' },
  analytics: { label: 'Insights', icon: 'bar-chart-outline', on: 'bar-chart' },
  add: { label: 'Add', icon: 'add-circle-outline', on: 'add-circle' },
  invest: { label: 'Invest', icon: 'trending-up-outline', on: 'trending-up' },
};

// Real blur on the web; on phones the bar is frosted white until a native blur is added
const blur = Platform.OS === 'web' ? ({ backdropFilter: 'blur(24px) saturate(180%)' } as object) : null;

// The icon gives a small hop when its tab is chosen
function TabIcon({ name, focused }: { name: keyof typeof Ionicons.glyphMap; focused: boolean }) {
  const reduce = useReducedMotion();
  const k = useSharedValue(1);
  useEffect(() => {
    if (focused && !reduce) k.value = withSequence(withTiming(1.25, { duration: 110 }), withSpring(1, Spring.press));
  }, [focused, reduce, k]);
  const st = useAnimatedStyle(() => ({ transform: [{ scale: k.value }, { translateY: (1 - k.value) * 10 }] }));
  return (
    <Animated.View style={st}>
      <Ionicons name={name} size={22} color={focused ? Corpus.gold : Corpus.text} />
    </Animated.View>
  );
}

export const TAB_BAR_SPACE = 96; // leave this much room at the bottom of tab screens

// the getting-started tour's next screen, as the tab it lives behind (other screens open from Today)
const TAB_OF = (route: string | null) => (route === '/add' ? 'add' : route === '/analytics' ? 'analytics' : route === '/invest' ? 'invest' : route ? 'index' : null);

export default function GlassTabBar({ state, navigation }: BottomTabBarProps) {
  const nextTab = TAB_OF(useJourneyNext());
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [solid, setSolid] = useState(false);
  useEffect(() => {
    AccessibilityInfo.isReduceTransparencyEnabled?.().then(setSolid).catch(() => {});
    const sub = AccessibilityInfo.addEventListener?.('reduceTransparencyChanged', setSolid);
    return () => sub?.remove();
  }, []);
  const glassLook = solid ? s.solid : blur;

  // The selected-tab pill slides to the tab you tap instead of jumping (skill: state-transition, continuity)
  const visible = state.routes.filter((r) => TABS[r.name]);
  const vi = visible.findIndex((r) => r.key === state.routes[state.index].key);
  const [w, setW] = useState(0);
  const tabW = w > 0 ? (w - 10) / visible.length : 0;
  const reduce = useReducedMotion();
  const x = useSharedValue(0);
  const shown = useSharedValue(0);
  useEffect(() => {
    if (!tabW) return;
    const to = Math.max(0, vi) * tabW;
    x.value = reduce || shown.value === 0 ? to : withSpring(to, Spring.snappy);
    shown.value = withTiming(vi >= 0 ? 1 : 0, { duration: 150 });
  }, [vi, tabW, reduce, x, shown]);
  const pill = useAnimatedStyle(() => ({ opacity: shown.value, transform: [{ translateX: x.value }] }));

  return (
    <View style={[s.wrap, { bottom: Math.max(insets.bottom, 10) + 6 }]} pointerEvents="box-none">
      <View style={[s.bar, glassLook]} accessibilityRole="tablist" onLayout={(e) => setW(e.nativeEvent.layout.width)}>
        {tabW > 0 && <Animated.View pointerEvents="none" style={[s.pill, { width: tabW }, pill]} />}
        {state.routes.map((r, i) => {
          const t = TABS[r.name];
          if (!t) return null; // Settings lives behind the profile button
          const focused = state.index === i;
          return (
            <Tap
              key={r.key}
              scaleTo={0.92}
              accessibilityRole="tab"
              accessibilityState={{ selected: focused }}
              accessibilityLabel={t.label}
              onPress={() => {
                const e = navigation.emit({ type: 'tabPress', target: r.key, canPreventDefault: true });
                if (!focused && !e.defaultPrevented) navigation.navigate(r.name);
              }}
              style={s.tab}
            >
              <View>
                <TabIcon name={focused ? t.on : t.icon} focused={focused} />
                {nextTab === r.name && !focused && <View style={s.nextDot} accessibilityLabel="Your next getting-started step is here" />}
              </View>
              <Text style={[s.label, focused && s.labelOn]}>{t.label}</Text>
            </Tap>
          );
        })}
      </View>
      <Tap style={[s.round, glassLook]} scaleTo={0.92} onPress={() => router.push('/ask' as Href)} accessibilityRole="button" accessibilityLabel="Ask Corpus">
        <Ionicons name="search" size={22} color={Corpus.text} />
      </Tap>
    </View>
  );
}

const glass = {
  backgroundColor: Corpus.glass,
  borderWidth: 0.5,
  borderColor: Corpus.glassEdge,
  shadowColor: Corpus.shadow,
  shadowOpacity: 1,
  shadowRadius: 18,
  shadowOffset: { width: 0, height: 8 },
  elevation: 10,
} as const;

const s = StyleSheet.create({
  wrap: { position: 'absolute', left: 16, right: 16, flexDirection: 'row', alignItems: 'center', gap: 10 },
  bar: { ...glass, flex: 1, height: 62, borderRadius: 31, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 5 },
  tab: { flex: 1, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center', gap: 2 },
  nextDot: { position: 'absolute', top: -2, right: -6, width: 10, height: 10, borderRadius: 5, backgroundColor: PastelBright.lilac.icon, borderWidth: 2, borderColor: Corpus.card },
  pill: { position: 'absolute', left: 5, top: 5, height: 52, borderRadius: 26, backgroundColor: Corpus.goldTint },
  label: { fontSize: Type.small, fontWeight: '500', color: Corpus.text },
  labelOn: { fontWeight: '700', color: Corpus.gold },
  round: { ...glass, width: 62, height: 62, borderRadius: 31, alignItems: 'center', justifyContent: 'center' },
  solid: { backgroundColor: Corpus.card, borderColor: Corpus.border },
});
