import { Button, Choice, Field, Sheet } from '@/components/ui';
import { Corpus, Type } from '@/constants/theme';
import { useToast } from '@/context/ToastContext';
import { sendFeedback, type FeedbackKind } from '@/services/feedback';
import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';

const KINDS = [
  { value: 'bug', label: 'Something broke', icon: 'bug' },
  { value: 'idea', label: 'An idea', icon: 'bulb' },
  { value: 'confusing', label: 'Confusing', icon: 'help-circle' },
  { value: 'love', label: 'I love this', icon: 'heart' },
] as const;

const PROMPT: Record<FeedbackKind, string> = {
  bug: 'What happened, and on which screen? What did you expect?',
  idea: 'What would make Corpus more useful for you?',
  confusing: 'Which part was hard to follow?',
  love: 'What do you like most?',
};

// Send feedback from inside the app: pick what it is, write a line or two, send.
export default function FeedbackSheet({ onClose }: { onClose: () => void }) {
  const { showToast } = useToast();
  const [kind, setKind] = useState<FeedbackKind>('idea');
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const ok = text.trim().length >= 3 && !busy;

  const send = async () => {
    if (!ok) return;
    setBusy(true);
    try {
      await sendFeedback(kind, text);
      showToast({ message: 'Thanks. Your feedback was sent' });
      onClose();
    } catch (e) {
      console.error('Feedback failed:', e);
      showToast({ message: 'Could not send. Check your connection and try again.' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Sheet title="Send feedback" subtitle="It goes straight to the people building Corpus" onClose={onClose}
      footer={<Button label="Send" icon="paper-plane" onPress={send} loading={busy} disabled={!ok} />}>
      <Choice tiles label="What is it?" options={KINDS} value={kind} onChange={setKind} />
      <Field label="Tell us" value={text} onChangeText={setText} placeholder={PROMPT[kind]} multiline maxLength={2000}
        style={{ minHeight: 120, textAlignVertical: 'top' }} />
      <Text style={s.note}>Your first name, the app version and your phone type are sent with it. Never your email, amounts or entries.</Text>
    </Sheet>
  );
}

const s = StyleSheet.create({
  note: { fontSize: Type.small, lineHeight: 17, color: Corpus.textMuted, paddingHorizontal: 4 },
});
