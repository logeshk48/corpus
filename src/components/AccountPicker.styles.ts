import { Corpus, Font, Space, Type } from '@/constants/theme';
import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  wrap: { gap: 8 },
  label: { fontSize: Type.small, fontFamily: Font.display, color: Corpus.textMuted, paddingHorizontal: 4 },
  row: { gap: Space.sm, paddingVertical: 2 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: 999, borderWidth: 1, borderColor: Corpus.border, backgroundColor: Corpus.card, paddingHorizontal: 14, minHeight: 40 },
  // picked: filled in the text colour, like the day pills (Today, Yesterday)
  chipOn: { borderColor: Corpus.text, backgroundColor: Corpus.text },
  text: { fontSize: Type.body, fontFamily: Font.display, color: Corpus.text },
  textOn: { color: Corpus.bg },
});
