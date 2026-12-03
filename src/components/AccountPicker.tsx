import { Corpus } from '@/constants/theme';
import { accountTypeMeta, type Account, type AccountType } from '@/types/account';
import { Ionicons } from '@expo/vector-icons';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { styles } from './AccountPicker.styles';

export const NO_ACCOUNT = '';

// "Paid from: Cash · HDFC · SBI Card". One tap picks where the money came from or went, so that
// account's balance moves with the entry. Tap the picked one again to leave it out.
export default function AccountPicker({ accounts, value, onChange, label, only }: {
  accounts: Account[]; value: string; onChange: (id: string) => void; label?: string; only?: AccountType[];
}) {
  const list = only ? accounts.filter((a) => only.includes(a.type)) : accounts;
  if (list.length === 0) return null;
  return (
    <View style={styles.wrap}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row} keyboardShouldPersistTaps="handled" accessibilityRole="radiogroup">
        {list.map((a) => {
          const on = value === a.id;
          return (
            <Pressable key={a.id} style={({ pressed }) => [styles.chip, on && styles.chipOn, pressed && { opacity: 0.75 }]} onPress={() => onChange(on ? NO_ACCOUNT : a.id)}
              accessibilityRole="radio" accessibilityState={{ selected: on }} accessibilityLabel={`${label ? `${label} ` : ''}${a.name}`}>
              <Ionicons name={accountTypeMeta(a.type).icon as keyof typeof Ionicons.glyphMap} size={15} color={on ? Corpus.bg : Corpus.textMuted} />
              <Text style={[styles.text, on && styles.textOn]}>{a.name}</Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}
