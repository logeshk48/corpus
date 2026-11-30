import { Corpus, Font, Type } from '@/constants/theme';
import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  lead: { fontSize: Type.bodyLg, color: Corpus.textMuted, lineHeight: 21, paddingHorizontal: 4 },
  section: { fontSize: Type.h3, fontFamily: Font.displayBold, color: Corpus.text, paddingHorizontal: 4 },
  tiles: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  skel: { backgroundColor: Corpus.card, borderRadius: 24 },
});
