import Jarvy from '@/components/fx/Jarvy';
import { Corpus, isDark, PastelBright, StickerInk } from '@/constants/theme';
import { View } from 'react-native';
import Svg, { Circle, Ellipse, G, Path, Rect, Text as SvgText } from 'react-native-svg';

const WHITE = Corpus.sheen; // white paper in both themes
type Tone = { bg: string; fg: string; icon: string };

// Big flat stickers for the Your money tiles: bold shapes in the tile's colour, white paper,
// and a dark ink outline, peeking in from the tile's corner. Drawn in code, nothing to load.
export default function MoneyArt({ kind, t, size, level = 0.4 }: { kind: string; t: Tone; size: number; level?: number }) {
  if (kind === 'jars') return <Jarvy mood={level >= 0.99 ? 'happy' : level > 0.05 ? 'calm' : 'sleepy'} level={Math.max(0.06, level)} color={t.icon} size={size * 0.8} />;
  // light theme: the tile's own deep ink; dark theme: the tile ink is light, so outlines go near-black
  const ink = isDark ? StickerInk : t.fg;
  const line = { stroke: ink, strokeWidth: 2.5, strokeLinejoin: 'round' as const };
  return (
    <View aria-hidden pointerEvents="none">
      <Svg width={size} height={size} viewBox="0 0 120 120">
        {kind === 'accounts' && (
          // a wallet with a card sliding out of it
          <G>
            <G transform="rotate(-12 57 40)">
              <Rect x={26} y={18} width={62} height={38} rx={7} fill={WHITE} {...line} />
              <Rect x={26} y={27} width={62} height={7} fill={ink} />
              <Rect x={34} y={42} width={18} height={6} rx={2} fill={t.icon} />
            </G>
            <Rect x={14} y={42} width={92} height={62} rx={16} fill={t.icon} {...line} />
            <Rect x={62} y={58} width={48} height={28} rx={12} fill={WHITE} {...line} />
            <Circle cx={76} cy={72} r={5} fill={ink} />
          </G>
        )}
        {kind === 'budgets' && (
          // a pie with one slice pulled out: the part of the month's money already used
          <G>
            <Path d="M54 66 L54 28 A38 38 0 1 0 92 66 Z" fill={t.icon} {...line} />
            <Path d="M64 56 L64 18 A38 38 0 0 1 102 56 Z" fill={WHITE} {...line} />
            <Circle cx={54} cy={66} r={6} fill={ink} />
          </G>
        )}
        {kind === 'people' && (
          // two people with a coin between them: money lent and borrowed
          <G>
            <Rect x={14} y={70} width={44} height={44} rx={22} fill={t.icon} {...line} />
            <Circle cx={36} cy={52} r={15} fill={t.icon} {...line} />
            <Rect x={62} y={74} width={44} height={42} rx={21} fill={WHITE} {...line} />
            <Circle cx={84} cy={56} r={15} fill={WHITE} {...line} />
            <Circle cx={60} cy={24} r={13} fill={PastelBright.butter.icon} {...line} />
            <SvgText x={60} y={29} fontSize={14} fontWeight="700" fill={ink} textAnchor="middle">₹</SvgText>
          </G>
        )}
        {kind === 'notebook' && (
          // a notebook with a pencil: write down what you remember
          <G>
            <Rect x={22} y={20} width={64} height={84} rx={8} fill={WHITE} {...line} />
            <Rect x={22} y={20} width={14} height={84} rx={6} fill={t.icon} {...line} />
            {[40, 54, 68, 82].map((y) => <Path key={y} d={`M46 ${y} L76 ${y}`} stroke={ink} strokeWidth={2.5} strokeLinecap="round" strokeOpacity={0.35} />)}
            <G transform="rotate(35 92 60)">
              <Rect x={86} y={20} width={14} height={62} rx={3} fill={PastelBright.butter.icon} {...line} />
              <Path d="M86 82 L93 98 L100 82 Z" fill={WHITE} {...line} />
              <Rect x={86} y={20} width={14} height={10} rx={3} fill={t.icon} {...line} />
            </G>
          </G>
        )}
        {kind === 'alarm' && (
          // an alarm clock with its two bells: things to sort out soon
          <G>
            <Circle cx={36} cy={30} r={13} fill={t.icon} {...line} />
            <Circle cx={84} cy={30} r={13} fill={t.icon} {...line} />
            <Path d="M40 100 L32 112 M80 100 L88 112" stroke={ink} strokeWidth={5} strokeLinecap="round" />
            <Circle cx={60} cy={68} r={38} fill={WHITE} {...line} />
            <Path d="M60 68 L60 44 M60 68 L76 78" stroke={ink} strokeWidth={5} strokeLinecap="round" />
            <Circle cx={60} cy={68} r={5} fill={t.icon} />
          </G>
        )}
        {kind === 'calendar' && (
          // a calendar page with this week's row marked
          <G>
            <Rect x={18} y={26} width={84} height={80} rx={12} fill={WHITE} {...line} />
            <Path d="M18 38 A12 12 0 0 1 30 26 L90 26 A12 12 0 0 1 102 38 L102 48 L18 48 Z" fill={t.icon} {...line} />
            <Rect x={36} y={14} width={8} height={20} rx={4} fill={ink} />
            <Rect x={76} y={14} width={8} height={20} rx={4} fill={ink} />
            {[0, 1, 2, 3].map((r) => [0, 1, 2, 3].map((c) => (
              <Rect key={`${r}${c}`} x={28 + c * 18} y={56 + r * 12} width={10} height={7} rx={2} fill={r === 2 ? t.icon : ink} fillOpacity={r === 2 ? 1 : 0.25} />
            )))}
          </G>
        )}
        {kind === 'bills' && (
          // a receipt with a torn bottom edge
          <G transform="rotate(6 60 60)">
            <Path d="M28 14 L92 14 L92 100 L84 108 L76 100 L68 108 L60 100 L52 108 L44 100 L36 108 L28 100 Z" fill={WHITE} {...line} />
            <Rect x={28} y={14} width={64} height={18} fill={t.icon} {...line} />
            {[46, 60, 74].map((y) => <Path key={y} d={`M38 ${y} L82 ${y}`} stroke={ink} strokeWidth={2.5} strokeLinecap="round" strokeOpacity={0.35} />)}
            <Path d="M38 88 L62 88" stroke={ink} strokeWidth={4} strokeLinecap="round" />
          </G>
        )}
        {kind === 'income' && (
          // a stack of coins with an arrow going up (kept to the top half so the figure stays clear)
          <G transform="translate(14 -46) scale(0.92)">
            {[0, 1, 2, 3].map((k) => (
              <G key={k}>
                <Path d={`M22 ${96 - k * 13} L22 ${104 - k * 13} A30 9 0 0 0 82 ${104 - k * 13} L82 ${96 - k * 13}`} fill={t.icon} {...line} />
                <Ellipse cx={52} cy={96 - k * 13} rx={30} ry={9} fill={k === 3 ? WHITE : t.icon} {...line} />
              </G>
            ))}
            <Path d="M98 70 L98 40 M86 52 L98 40 L110 52" fill="none" stroke={ink} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
          </G>
        )}
      </Svg>
    </View>
  );
}
