import Jarvy from '@/components/fx/Jarvy';
import { Tap } from '@/components/ui';
import { Font, PastelBright, tabular, Type, type PastelName } from '@/constants/theme';
import { savedOf, VAULT_COLORS, type VaultWithBalance } from '@/types/vault';
import { compactINR, formatINR } from '@/utils/format';
import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

// Each jar colour has a bright paper tile to match
const TONE: PastelName[] = ['butter', 'mint', 'sky', 'lilac', 'peach', 'rose'];
const toneOf = (color: string) => TONE[Math.max(0, VAULT_COLORS.indexOf(color))] ?? 'butter';

// One jar in the grid, as a bright tile: a status pill, the name, the amount, ten pips for how close it is
// to its goal, and Jarvy peeking in from the bottom corner, filled to the same level (asleep when empty,
// happy when the goal is reached).
// The + sits beside the tile's tap area (not inside it) so web never gets a button inside a button.
export default function JarTile({ jar, width, onOpen, onAdd }: { jar: VaultWithBalance; width: number; onOpen: () => void; onAdd: () => void }) {
  const t = PastelBright[toneOf(jar.color)];
  const saved = savedOf(jar);
  const pct = jar.goal ? Math.min(100, Math.round((saved / jar.goal) * 100)) : null;
  const reached = jar.goal !== undefined && saved >= jar.goal;
  const pill = jar.goal ? (reached ? 'Goal reached' : `${pct}%`) : jar.addedThisMonth > 0 ? 'Growing' : 'No goal';
  const line = jar.goal
    ? reached ? `${compactINR(jar.goal)} goal` : `of ${compactINR(jar.goal)}`
    : jar.addedThisMonth > 0 ? `${compactINR(jar.addedThisMonth)} this month` : 'Tap + to add';
  const pips = pct === null ? 0 : Math.round(pct / 10);
  return (
    <View style={{ width }}>
      <Tap onPress={onOpen} style={[s.card, { backgroundColor: t.bg }]} accessibilityRole="button" accessibilityLabel={`${jar.name}, ${formatINR(saved)} saved. ${pct !== null ? `${pct}% of ${formatINR(jar.goal!)}` : line}`}>
        <View style={s.peek} pointerEvents="none">
          <Jarvy mood={reached ? 'happy' : saved > 0 ? 'calm' : 'sleepy'} level={jar.goal ? Math.max(0.06, Math.min(0.95, saved / jar.goal)) : saved > 0 ? 0.55 : 0.06} color={t.icon} size={72} />
        </View>
        <View style={[s.pill, { borderColor: t.icon }]}><Text style={[s.pillText, { color: t.fg }]}>{pill}</Text></View>
        <View style={s.nameRow}>
          <Text style={[s.name, { color: t.fg }]} numberOfLines={2}>{jar.name}</Text>
          <Ionicons name="chevron-forward" size={14} color={t.fg} />
        </View>
        {pct !== null && (
          <View style={s.pips}>
            {Array.from({ length: 10 }, (_, i) => <View key={i} style={[s.pip, { backgroundColor: t.icon, opacity: i < pips ? 1 : 0.22 }]} />)}
          </View>
        )}
        <View style={{ marginTop: 'auto' }}>
          <View>
            <Text style={[s.amount, { color: t.fg }]} numberOfLines={1}>{formatINR(saved)}</Text>
            <Text style={[s.line, { color: t.fg }]} numberOfLines={1}>{line}</Text>
          </View>
        </View>
      </Tap>
      <Pressable onPress={onAdd} hitSlop={6} style={({ pressed }) => [s.add, { backgroundColor: t.fg }, pressed && { opacity: 0.7 }]} accessibilityRole="button" accessibilityLabel={`Add money to ${jar.name}`}>
        <Ionicons name="add" size={20} color={t.bg} />
      </Pressable>
    </View>
  );
}

const s = StyleSheet.create({
  card: { borderRadius: 26, padding: 14, gap: 8, minHeight: 196, overflow: 'hidden' },
  peek: { position: 'absolute', right: -12, bottom: -16, transform: [{ rotate: '-10deg' }] },
  pill: { alignSelf: 'flex-start', paddingHorizontal: 9, paddingVertical: 3, borderRadius: 999, borderWidth: 1.5 },
  pillText: { fontSize: Type.small, fontFamily: Font.display, ...tabular },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  name: { fontSize: Type.label, fontFamily: Font.displayBold, flexShrink: 1 },
  amount: { fontSize: Type.h2, fontFamily: Font.displayBold, letterSpacing: -0.5, ...tabular },
  line: { fontSize: Type.small, opacity: 0.8, paddingRight: 52, ...tabular },
  pips: { flexDirection: 'row', gap: 4, marginTop: 2 },
  pip: { flex: 1, height: 10, borderRadius: 5 },
  add: { position: 'absolute', top: 12, right: 12, width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
});
