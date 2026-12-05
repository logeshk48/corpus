import { Font, tabular, Type } from '@/constants/theme';
import { StyleSheet } from 'react-native';

// Budgets headline: lilac paper, price-tag amount, three bezel rings, readings, the monthly budget row
export const styles = StyleSheet.create({
  card: { overflow: 'hidden', borderRadius: 28, padding: 18, gap: 4 },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  label: { fontSize: Type.label, fontFamily: Font.display },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 5, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 5 },
  pillText: { fontSize: Type.small, fontFamily: Font.displayBold },
  figure: { flexDirection: 'row', alignItems: 'baseline', gap: 6, marginTop: 6, flexWrap: 'wrap' },
  rupee: { fontSize: Type.h2, fontFamily: Font.display, opacity: 0.7, marginRight: -3 },
  big: { fontSize: Type.hero, fontFamily: Font.displayBold, letterSpacing: -1.2, ...tabular },
  soft: { fontSize: Type.h2, fontFamily: Font.serif, opacity: 0.75 },
  of: { fontSize: Type.bodyLg, opacity: 0.85, ...tabular },
  rings: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 12 },
  ringCol: { flex: 1, alignItems: 'center', gap: 1 },
  ringLabel: { fontSize: Type.small, opacity: 0.75, marginTop: 4 },
  ringSub: { fontSize: Type.body, fontFamily: Font.displayBold, ...tabular },
  strip: { flexDirection: 'row', marginTop: 12, paddingTop: 12, borderTopWidth: 1 },
  stat: { flex: 1, gap: 2 },
  rule: { width: 1, marginHorizontal: 12 },
  statLabel: { fontSize: Type.small, opacity: 0.75 },
  statValue: { fontSize: Type.title, fontFamily: Font.displayBold, ...tabular },
  monthly: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 12, minHeight: 44, borderRadius: 14, paddingHorizontal: 14 },
  monthlyLabel: { flex: 1, fontSize: Type.bodyLg },
  monthlyValue: { fontSize: Type.bodyLg, fontFamily: Font.displayBold, ...tabular },
  monthlyAction: { fontSize: Type.bodyLg, opacity: 0.7 },
});
