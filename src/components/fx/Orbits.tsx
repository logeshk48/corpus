import { View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

// Faint orbit lines from a card's top-right corner, with one small body on an orbit and a speck on another.
// Decoration only: 9% ink, sits behind the content. `turn` moves the body so each card's sky differs.
export default function Orbits({ ink, body, turn = 2.35 }: { ink: string; body: string; turn?: number }) {
  const W = 190, H = 150;
  return (
    <View style={{ position: 'absolute', top: 0, right: 0 }} pointerEvents="none">
      <Svg width={W} height={H} aria-hidden>
        {[58, 96, 136, 178].map((r) => <Circle key={r} cx={W} cy={0} r={r} fill="none" stroke={ink} strokeOpacity={0.09} strokeWidth={1} />)}
        <Circle cx={W + Math.cos(turn) * 96} cy={Math.sin(turn) * 96} r={4.5} fill={body} />
        <Circle cx={W + Math.cos(turn + 0.55) * 136} cy={Math.sin(turn + 0.55) * 136} r={2.5} fill={ink} fillOpacity={0.35} />
      </Svg>
    </View>
  );
}
