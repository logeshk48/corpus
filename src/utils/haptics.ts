import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

// Small, honest feedback for the moments that matter. Only for something you just did, never on a timer,
// never while scrolling. Web has no haptics, so these do nothing there. A phone with haptics turned
// off in its own settings stays silent too, since the system decides.
const run = (f: () => Promise<void>) => {
  if (Platform.OS === 'web') return;
  f().catch(() => {});
};

export const haptic = {
  // a spend saved: one light tap (the jar drops on Home)
  tap: () => run(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)),
  // money came in, a bill or EMI marked paid
  success: () => run(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)),
  // something is missing before you can save (an amount, a category)
  nudge: () => run(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning)),
  // saving failed
  error: () => run(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)),
  // a tiny tick: tapping the jar, picking a day
  tick: () => run(() => Haptics.selectionAsync()),
};
