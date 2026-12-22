import type React from 'react';
import { Corpus, Pastel } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { useSettings } from '@/hooks/useSettings';
import { Ionicons } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';
import { useInbox } from '@/hooks/useInbox';
import { useRouter, type Href } from 'expo-router';
import { styles } from './HomeHeader.styles';

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

// Saved name → email prefix ("logesh" from logesh@...) → generic
function displayNameFor(saved: string | undefined, email: string | null | undefined) {
  if (saved?.trim()) return saved.trim();
  const prefix = email?.split('@')[0];
  if (prefix) return prefix.charAt(0).toUpperCase() + prefix.slice(1);
  return 'there';
}

export default function HomeHeader({ streak = 0, loggedToday = true, ink, right }: { streak?: number; loggedToday?: boolean; ink?: string; right?: React.ReactNode }) {
  const { user } = useAuth();
  const { settings } = useSettings();
  const name = displayNameFor(settings.displayName, user?.email);
  const router = useRouter();
  const { attention } = useInbox();

  const d = new Date();
  const today = `${d.toLocaleDateString('en-IN', { weekday: 'short' })} ${d.getDate()} ${d.toLocaleDateString('en-IN', { month: 'short' })}`;

  // Apple large-title header: date line + round glass buttons, then a big "Today"
  return (
    <View style={styles.wrap}>
      <View style={styles.container}>
        <Text style={[styles.greeting, ink ? { color: ink, opacity: 0.75 } : null]} numberOfLines={1}>{getGreeting()}, {name}</Text>
        <View style={styles.actions}>
          <Pressable style={styles.round} hitSlop={4} onPress={() => router.push('/inbox' as Href)} accessibilityLabel={`Reminders${attention ? `, ${attention} need attention` : ''}`}>
            <Ionicons name="notifications-outline" size={19} color={Corpus.text} />
            {attention > 0 && <View style={styles.dot} />}
          </Pressable>
          <Pressable style={[styles.round, styles.avatar]} hitSlop={4} onPress={() => router.push('/settings' as Href)} accessibilityLabel="Profile and settings">
            <Text style={styles.avatarText}>{name.charAt(0).toUpperCase()}</Text>
          </Pressable>
        </View>
      </View>
      <View style={styles.titleRow}>
        <View style={styles.titleLeft}>
          <Text style={[styles.name, ink ? { color: ink } : null]} accessibilityRole="header">Today</Text>
          <Text style={[styles.date, ink ? { color: ink, opacity: 0.7 } : null]}>{today}</Text>
        </View>
        {right}
        {!right && streak >= 2 && (
          <View style={[styles.streak, !loggedToday && styles.streakDim]} accessibilityLabel={`${streak} day logging streak${loggedToday ? '' : ', log something today to keep it'}`}>
            <Ionicons name="flame" size={15} color={Pastel.peach.icon} />
            <Text style={styles.streakText}>{streak}-day streak</Text>
          </View>
        )}
      </View>
    </View>
  );
}
