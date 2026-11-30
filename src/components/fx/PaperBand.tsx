import { PastelBright, type PastelName } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { Animated, StyleSheet } from 'react-native';

// Which bright pastel paper goes with a colour: picked from its hue (greys get lilac)
export function paperOf(c: string): PastelName {
  const m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(c);
  if (!m) return 'lilac';
  const [r, g, b] = m.slice(1).map((x) => parseInt(x, 16) / 255);
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
  if (d < 0.12) return 'lilac';
  const h = (max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60;
  return h < 18 ? 'rose' : h < 42 ? 'peach' : h < 68 ? 'butter' : h < 165 ? 'mint' : h < 250 ? 'sky' : h < 325 ? 'lilac' : 'rose';
}
export const paper = (c: string) => PastelBright[paperOf(c)];

// The page's background: a flat band of bright pastel paper behind the title, rounded at the bottom,
// with the screen's icon as a big faint sticker in its corner. It scrolls away with the page (pass the
// scroll position), and the first card overlaps its bottom edge. Pure decoration, hidden from screen readers.
export default function PaperBand({ color, height, scrollY, icon }: { color: string; height: number; scrollY?: Animated.Value; icon?: string }) {
  const p = paper(color);
  return (
    <Animated.View pointerEvents="none" aria-hidden
      style={[s.band, { height, backgroundColor: p.bg }, scrollY ? { transform: [{ translateY: Animated.multiply(scrollY, -1) }] } : null]}>
      {icon && <Ionicons name={icon as keyof typeof Ionicons.glyphMap} size={168} color={p.icon} style={s.sticker} />}
    </Animated.View>
  );
}

const s = StyleSheet.create({
  band: { position: 'absolute', top: 0, left: 0, right: 0, borderBottomLeftRadius: 40, borderBottomRightRadius: 40, overflow: 'hidden' },
  sticker: { position: 'absolute', right: -26, bottom: -40, opacity: 0.3, transform: [{ rotate: '-14deg' }] },
});
