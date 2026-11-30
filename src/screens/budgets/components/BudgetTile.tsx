import { paper } from '@/components/fx/PaperBand';
import { Tap } from '@/components/ui';
import { CategoryChip, Chip, Font, tabular, Type } from '@/constants/theme';
import { monthProgress, perDayLeft, type BudgetStatus } from '@/utils/budgets';
import { compactINR, formatINR } from '@/utils/format';
import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

const PILL = { ok: 'On track', warning: 'Nearly used', over: 'Over' } as const;

// One category limit as a bright paper tile in the category's colour: a status pill, the name,
// what's left in large type, ten pips for how much is used (a gap marks even pace by today), and the day amount.
export default function BudgetTile({ budget, onPress }: { budget: BudgetStatus; onPress: () => void }) {
  const t = paper(CategoryChip[budget.categoryId] ?? Chip.gray);
  const over = budget.state === 'over';
  const used = Math.min(10, Math.round((budget.spent / budget.limit) * 10));
  const pace = Math.round(monthProgress() * 10); // pips filled by today if you spent evenly
  const day = Math.floor(perDayLeft(budget.remaining));
  return (
    <Tap onPress={onPress} scaleTo={0.97} style={[s.tile, { backgroundColor: t.bg }]} accessibilityRole="button"
      accessibilityLabel={`${budget.label}: ${formatINR(budget.spent)} of ${formatINR(budget.limit)}. ${over ? `Over by ${formatINR(-budget.remaining)}` : `${formatINR(budget.remaining)} left, ${formatINR(day)} a day`}. ${PILL[budget.state]}`}
      accessibilityHint="Edit this limit">
      <View style={s.top}>
        <View style={[s.pill, over ? { backgroundColor: t.fg, borderColor: t.fg } : { borderColor: t.icon }]}>
          <Text style={[s.pillText, { color: over ? t.bg : t.fg }]}>{PILL[budget.state]}</Text>
        </View>
        <Ionicons name={budget.icon as keyof typeof Ionicons.glyphMap} size={20} color={t.icon} />
      </View>
      <View style={s.nameRow}>
        <Text style={[s.name, { color: t.fg }]} numberOfLines={1}>{budget.label}</Text>
        <Ionicons name="chevron-forward" size={14} color={t.fg} />
      </View>
      <View style={s.pips}>
        {Array.from({ length: 10 }, (_, i) => (
          <View key={i} style={[s.pip, { backgroundColor: t.icon, opacity: i < used ? 1 : 0.22 }, i === pace - 1 && s.paceMark]} />
        ))}
      </View>
      <View style={{ marginTop: 'auto' }}>
        <Text style={[s.amount, { color: t.fg }]} numberOfLines={1}>{formatINR(Math.abs(budget.remaining))}</Text>
        <Text style={[s.line, { color: t.fg }]} numberOfLines={1}>
          {over ? `over ${compactINR(budget.limit)}` : budget.state === 'warning' ? `left of ${compactINR(budget.limit)}` : `left, ${formatINR(day)} a day`}
        </Text>
      </View>
    </Tap>
  );
}

const s = StyleSheet.create({
  tile: { flexGrow: 1, flexBasis: '46%', minHeight: 176, borderRadius: 26, padding: 14, gap: 8 },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  pill: { paddingHorizontal: 9, paddingVertical: 3, borderRadius: 999, borderWidth: 1.5 },
  pillText: { fontSize: Type.small, fontFamily: Font.display },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
  name: { fontSize: Type.label, fontFamily: Font.displayBold, flexShrink: 1 },
  pips: { flexDirection: 'row', gap: 4 },
  pip: { flex: 1, height: 10, borderRadius: 5 },
  paceMark: { marginRight: 4 },
  amount: { fontSize: Type.h2, fontFamily: Font.displayBold, letterSpacing: -0.5, ...tabular },
  line: { fontSize: Type.small, opacity: 0.8, ...tabular },
});
