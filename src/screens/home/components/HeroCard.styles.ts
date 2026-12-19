import { StyleSheet } from 'react-native';
import { Corpus, Font, Space, tabular, Type } from '@/constants/theme';

// Today's hero, version 5: the jar is the meter. Jar on the left, what you can spend on the right,
// one sentence that teaches the jar, and a quiet footer with the day and the comfortable range.
export const styles = StyleSheet.create({
  card: { borderRadius: 30, padding: 20, gap: Space.md, backgroundColor: Corpus.card, borderWidth: 1, borderColor: Corpus.border, overflow: 'hidden' },
  top: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  side: { flex: 1, minWidth: 0, gap: 4 },
  chip: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  chipText: { fontSize: Type.small, fontFamily: Font.displayBold },
  kicker: { fontSize: Type.bodyLg, color: Corpus.textMuted, marginTop: 4 },
  big: { fontSize: Type.entry, fontFamily: Font.displayBold, letterSpacing: -1.8, lineHeight: Type.entry + 4, color: Corpus.text, ...tabular },
  soft: { fontSize: Type.h1, fontFamily: Font.serif, lineHeight: Type.h1 + 2, color: Corpus.text },
  line: { fontSize: Type.body, lineHeight: 20, color: Corpus.textMuted },
  strong: { fontFamily: Font.display, color: Corpus.text },
  foot: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingTop: Space.md - 4, borderTopWidth: 1, borderTopColor: Corpus.border },
  footText: { fontSize: Type.body, color: Corpus.textMuted, flexShrink: 1, ...tabular },
  how: { marginLeft: 'auto', fontSize: Type.body, fontFamily: Font.displayBold, color: Corpus.text },
  skeleton: { height: 40, width: '80%', borderRadius: 10, backgroundColor: Corpus.cardAlt, marginTop: 6 },
});
