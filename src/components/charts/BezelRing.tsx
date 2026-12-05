import { Corpus, Font, tabular, Type } from '@/constants/theme';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Defs, Line, LinearGradient, Stop } from 'react-native-svg';

// A ring with a watch-bezel finish: 40 fine ticks around it (every tenth longer, the ones the arc has
// passed darker), an arc that fades from soft to full along its length, and a white knob where it ends.
// Used on Today and Insights so both read as one design. Flat: no glow, no blur.
let seq = 0;
export default function BezelRing({ frac, t = 1, color, track, center, unit, size = 96 }: {
  frac: number; t?: number; color: string; track: string; center: string; unit?: string; size?: number;
}) {
  const S = size, c = S / 2, w = Math.round(S / 10.5), r = c - w / 2 - 8, len = 2 * Math.PI * r;
  const v = Math.min(1, Math.max(0, frac)) * t;
  const id = `bezel${(seq = (seq + 1) % 100000)}`;
  const end = v * Math.PI * 2 - Math.PI / 2;
  const TICKS = 40;
  return (
    <View style={{ width: S, height: S, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={S} height={S} aria-hidden>
        <Defs>
          <LinearGradient id={id} x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={color} stopOpacity={0.45} />
            <Stop offset="1" stopColor={color} stopOpacity={1} />
          </LinearGradient>
        </Defs>
        {Array.from({ length: TICKS }, (_, i) => {
          const a = (i / TICKS) * Math.PI * 2 - Math.PI / 2;
          const major = i % 10 === 0;
          const r1 = c - (major ? 6 : 4), r2 = c - 1.5;
          return <Line key={i} x1={c + Math.cos(a) * r1} y1={c + Math.sin(a) * r1} x2={c + Math.cos(a) * r2} y2={c + Math.sin(a) * r2} stroke={color} strokeOpacity={i / TICKS < v ? 0.55 : 0.16} strokeWidth={major ? 1.6 : 1} strokeLinecap="round" />;
        })}
        <Circle cx={c} cy={c} r={r} fill="none" stroke={track} strokeWidth={w} />
        {v > 0.004 && <Circle cx={c} cy={c} r={r} fill="none" stroke={`url(#${id})`} strokeWidth={w} strokeLinecap="round" strokeDasharray={`${len * v} ${len}`} transform={`rotate(-90 ${c} ${c})`} />}
        {v > 0.004 && <Circle cx={c + Math.cos(end) * r} cy={c + Math.sin(end) * r} r={w / 2 + 1.5} fill={Corpus.sheen} stroke={color} strokeWidth={2.5} />}
      </Svg>
      <View style={st.in} pointerEvents="none">
        <Text style={[st.value, { color }, S < 80 && st.valueSm]} numberOfLines={1}>{center}</Text>
        {unit ? <Text style={[st.unit, { color }]}>{unit}</Text> : null}
      </View>
    </View>
  );
}

const st = StyleSheet.create({
  in: { position: 'absolute', alignItems: 'center' },
  value: { fontSize: Type.title, fontFamily: Font.displayBold, letterSpacing: -0.4, ...tabular },
  valueSm: { fontSize: Type.small },
  unit: { fontSize: Type.caption, marginTop: -2 },
});
