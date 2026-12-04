import { StyleSheet } from 'react-native';
import { Font, Space, tabular, Type } from '@/constants/theme';

// Today's hero: pastel paper, big number, concentric rings with key rows, pips for the last days
export const styles = StyleSheet.create({
  card: { borderRadius: 28, padding: 18, overflow: 'hidden' },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  kicker: { fontSize: Type.label, fontFamily: Font.display },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999 },
  pillText: { fontSize: Type.small, fontFamily: Font.displayBold, ...tabular },
  amount: { fontSize: Type.hero, fontFamily: Font.displayBold, letterSpacing: -1.5, marginTop: 4, ...tabular },
  amountL: { fontSize: Type.entry, fontFamily: Font.displayBold, letterSpacing: -1.8, marginTop: 4, ...tabular },
  amountXL: { fontSize: Type.story, fontFamily: Font.displayBold, letterSpacing: -3, lineHeight: 70, marginTop: 2, ...tabular },
  figure: { flexDirection: 'row', alignItems: 'baseline', gap: 6, marginTop: 6, marginBottom: 2 },
  rupee: { fontSize: Type.h2, fontFamily: Font.display, opacity: 0.7, marginRight: -3 },
  num: { fontSize: Type.hero, fontFamily: Font.displayBold, letterSpacing: -1.2, ...tabular },
  to: { fontSize: Type.h2, fontFamily: Font.serif, opacity: 0.75 },
  voice: { fontSize: Type.bodyLg, opacity: 0.85 },
  middle: { flexDirection: 'row', justifyContent: 'space-between', marginTop: Space.md },
  ringCol: { flex: 1, alignItems: 'center', gap: 1 },
  ring: { width: 96, height: 96, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  ringIn: { position: 'absolute', alignItems: 'center' },
  ringValue: { fontSize: Type.title, fontFamily: Font.displayBold, letterSpacing: -0.4, ...tabular },
  ringUnit: { fontSize: Type.caption, marginTop: -2 },
  ringLabel: { fontSize: Type.small, opacity: 0.75 },
  ringSub: { fontSize: Type.body, fontFamily: Font.displayBold, ...tabular },
  foot: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginTop: Space.md, paddingTop: Space.md, borderTopWidth: 1 },
  pips: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  orbits: { position: 'absolute', top: 0, right: 0 },
  pip: { width: 10, height: 10, borderRadius: 5 },
  pipToday: { width: 26, height: 10, borderRadius: 5 },
  footText: { flexShrink: 1, fontSize: Type.small, fontFamily: Font.display, ...tabular },
  skeleton: { height: 44, width: '70%', borderRadius: 10, marginTop: 8 },
});
