import Constants from 'expo-constants';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { Platform } from 'react-native';
import { auth, db } from './firebase';

export type FeedbackKind = 'bug' | 'idea' | 'confusing' | 'love';

// Feedback goes to one top-level collection that people can add to but never read back.
// You read it in the Firebase console (Firestore → feedback). Only the first name is sent, never the email.
export async function sendFeedback(kind: FeedbackKind, message: string, screen?: string) {
  const user = auth.currentUser;
  if (!user) throw new Error('Not signed in');
  await addDoc(collection(db, 'feedback'), {
    uid: user.uid,
    name: (user.displayName ?? '').split(' ')[0].slice(0, 40) || null,
    kind,
    message: message.trim().slice(0, 2000),
    screen: screen ?? null,
    app: Constants.expoConfig?.version ?? null,
    platform: Platform.OS,
    createdAt: serverTimestamp(),
  });
}
