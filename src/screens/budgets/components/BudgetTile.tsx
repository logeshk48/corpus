import BezelRing from '@/components/charts/BezelRing';
import { paper } from '@/components/fx/PaperBand';
import { Tap } from '@/components/ui';
import { CategoryChip, Chip, Font, tabular, Type } from '@/constants/theme';
import { perDayLeft, type BudgetStatus } from '@/utils/budgets';
import { compactINR, formatINR } from '@/utils/format';
import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

const PILL = { ok: 'On track', warning: 'Nearly used', over: 'Over' } as const;

// One category limit as a paper tile in the category's colour: a status pill, the name, a bezel ring
// for how much of the limit is used, what's left in large type, and the day amount.
export default function BudgetTile({ budget, onPress }: { budget: BudgetStatus; onPress: () => void }) {
  const t = paper(CategoryChip[budget.categoryId] ?? Chip.gray);
  const over = budget.state === 'over';
  const usedFrac = budget.spent / budget.limit;
  const day = Math.floor(perDayLeft(budget.remaining));
  return (
    <Tap onPress={onPress} scaleTo={0.97} style={[s.tile, { backgroundColor: t.bg }]} accessibilityRole="button"
      accessibilityLabel={`${budget.label}: ${formatINR(budget.spent)} of ${formatINR(budget.limit)}. ${over ? `Over by ${formatINR(-budget.remaining)}` : `${formatINR(budget.remaining)} left, ${formatINR(day)} a day`}. ${PILL[budget.state]}`}
      accessibilityHint="Edit this limit">
      <View style={s.top}>
        <View style={[s.pill, over ? { backgroundColor: t.fg, borderColor: t.fg } : { borderColor: t.icon }]}>
          <Text style={[s.pillText, { color: over ? t.bg : t.fg }]}>{PILL[budget.state]}</Text>
        </View>
        <BezelRing frac={Math.min(1, usedFrac)} color={over ? t.fg : t.icon} track={t.fg + '17'} center={usedFrac >= 10 ? `${Math.floor(usedFrac)}x` : `${Math.round(usedFrac * 100)}%`} size={64} />
      </View>
      <View style={s.nameRow}>
        <Ionicons name={budget.icon as keyof typeof Ionicons.glyphMap} size={15} color={t.icon} />
        <Text style={[s.name, { color: t.fg }]} numberOfLines={1}>{budget.label}</Text>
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
  tile: { flexGrow: 1, flexBasis: '46%', minHeight: 150, borderRadius: 26, padding: 14, gap: 10 },
  top: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 4, marginBottom: -10 },
  pill: { alignSelf: 'flex-start', paddingHorizontal: 9, paddingVertical: 3, borderRadius: 999, borderWidth: 1.5 },
  pillText: { fontSize: Type.small, fontFamily: Font.display },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  name: { fontSize: Type.label, fontFamily: Font.displayBold, flexShrink: 1 },
  amount: { fontSize: Type.h2, fontFamily: Font.displayBold, letterSpacing: -0.5, ...tabular },
  line: { fontSize: Type.small, opacity: 0.8, ...tabular },
});
