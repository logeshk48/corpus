import Jarvy from '@/components/fx/Jarvy';
import { Corpus, PastelBright } from '@/constants/theme';
import { View } from 'react-native';
import Svg, { Circle, Ellipse, G, Path, Rect, Text as SvgText } from 'react-native-svg';

const WHITE = Corpus.sheen; // white paper in both themes
type Tone = { bg: string; fg: string; icon: string };

// Big flat stickers for the Your money tiles: bold shapes in the tile's colour, white paper,
// and a dark ink outline, peeking in from the tile's corner. Drawn in code, nothing to load.
export default function MoneyArt({ kind, t, size, level = 0.4 }: { kind: string; t: Tone; size: number; level?: number }) {
  if (kind === 'jars') return <Jarvy mood={level >= 0.99 ? 'happy' : level > 0.05 ? 'calm' : 'sleepy'} level={Math.max(0.06, level)} color={t.icon} size={size * 0.8} />;
  const ink = t.fg;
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
