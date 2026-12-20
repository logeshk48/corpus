import { JarGlass, JarTone, type JarMood } from '@/constants/theme';
import { Corpus } from '@/constants/theme';
import { useTween } from '@/hooks/useTween';
import { useEffect, useId, useRef, useState } from 'react';
import { Pressable } from 'react-native';
import Svg, { ClipPath, Defs, Path, Rect } from 'react-native-svg';
import { haptic } from '@/utils/haptics';

// The Today jar: the liquid is the money left this month, the dashed tick on the side is where it
// would be if you spent evenly. Above the tick is fine, below it is a warning. The eyes say it again.
// Motion only answers a change: the level slides with a small slosh, the eyes widen for a blink,
// the colour fades into the new mood. Reduce Motion: everything jumps straight to the end (useTween).
export type JarEyes = 'calm' | 'look' | 'worried' | 'happy' | 'half' | 'sleepy' | 'wide';
const EYES: Record<JarEyes, [string, number]> = {
  calm: ['M44 58 V70 M76 58 V70', 10],
  look: ['M50 64 V74 M82 64 V74', 10],
  worried: ['M44 64 h0.1 M76 64 h0.1', 13],
  happy: ['M36 68 Q44 56 52 68 M68 68 Q76 56 84 68', 5],
  half: ['M37 66 H51 M69 66 H83 M40 62 H48 M72 62 H80', 6],
  sleepy: ['M36 64 Q44 70 52 64 M68 64 Q76 70 84 64', 5],
  wide: ['M44 64 h0.1 M76 64 h0.1', 15],
};
const DROP = 'M100 28 C97 35 94 38 94 42 a6 6 0 0 0 12 0 C106 38 103 35 100 28 Z';

const yOf = (v: number) => 144 - Math.max(0, Math.min(1, v)) * 118;
function liquid(y: number, a: number) { return `M0 ${y} Q30 ${y - a} 60 ${y} T120 ${y} V150 H0 Z`; }
function foam(y: number, a: number) { return `M0 ${y} Q30 ${y - a} 60 ${y} T120 ${y} V${y + 5} Q90 ${y + 11} 60 ${y + 5} T0 ${y + 5} Z`; }

export default function JarMeter({ level, target, mood, eyes, width = 120 }: {
  level: number; target: number; mood: JarMood; eyes: JarEyes; width?: number;
}) {
  const id = useId().replace(/:/g, '');
  const h = (width * 150) / 120;
  const goal = Math.max(0, Math.min(1, level));
  const lv = useTween(goal, 600);
  const moving = Math.abs(goal - lv) > 0.004;
  // the surface sloshes harder while the level is moving, then settles back to a gentle curve
  const amp = 7 + Math.min(9, Math.abs(goal - lv) * 240);

  // colour fade: the old liquid stays underneath while the new one fades in on top
  const tone = JarTone[mood];
  const [prev, setPrev] = useState(tone);
  const [step, setStep] = useState(0);
  const last = useRef(mood);
  useEffect(() => {
    if (last.current === mood) return;
    setPrev(JarTone[last.current]);
    last.current = mood;
    setStep((n) => n + 1);
  }, [mood]);
  const fade = useTween(step, 400);
  const newOpacity = step === 0 ? 1 : Math.max(0, Math.min(1, 1 - (step - fade)));

  // tap the jar: one quick blink (wakes a sleepy jar for a moment)
  const [blink, setBlink] = useState(false);
  useEffect(() => { if (!blink) return; const t = setTimeout(() => setBlink(false), 260); return () => clearTimeout(t); }, [blink]);

  const shown: JarEyes = blink ? (eyes === 'sleepy' || eyes === 'half' ? 'calm' : 'sleepy') : moving ? 'wide' : eyes;
  const [d, w] = EYES[shown];
  const y = yOf(lv);
  const t = yOf(target);

  return (
    <Pressable onPress={() => { haptic.tick(); setBlink(true); }} accessible={false} hitSlop={4} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Svg width={width} height={h} viewBox="0 0 120 150">
        <Defs>
          <ClipPath id={`jm${id}`}><Rect x={10} y={24} width={100} height={120} rx={40} /></ClipPath>
        </Defs>
        <Rect x={34} y={6} width={52} height={14} rx={7} fill={JarGlass.lid} />
        <Rect x={10} y={24} width={100} height={120} rx={40} fill={JarGlass.glass} stroke={JarGlass.edge} strokeWidth={2} />
        {newOpacity < 1 && <Path d={liquid(y, amp)} fill={prev.liquid} clipPath={`url(#jm${id})`} />}
        <Path d={liquid(y, amp)} fill={tone.liquid} opacity={newOpacity} clipPath={`url(#jm${id})`} />
        <Path d={foam(y, amp)} fill={tone.foam} opacity={newOpacity} clipPath={`url(#jm${id})`} />
        <Path d={`M96 ${t} H120`} stroke={JarGlass.line} strokeWidth={3} strokeLinecap="round" strokeDasharray="3 4" />
        <Path d={d} stroke={Corpus.jarInk} strokeWidth={w} strokeLinecap="round" fill="none" />
        {mood === 'over' && <Path d={DROP} fill={JarTone.pay.liquid} />}
        <Rect x={20} y={38} width={7} height={26} rx={3.5} fill={Corpus.sheen} opacity={0.7} />
      </Svg>
    </Pressable>
  );
}
