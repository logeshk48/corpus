import { Platform, Share } from 'react-native';

// Share a plain message: the phone's share sheet (WhatsApp, SMS, anything), or in a browser the share
// sheet where there is one, otherwise copy it. `say` shows a short toast.
export async function shareText(message: string, say: (m: string) => void) {
  if (Platform.OS === 'web') {
    const nav = globalThis.navigator as Navigator | undefined;
    try {
      if (nav?.share) { await nav.share({ text: message }); return; }
      await nav?.clipboard?.writeText(message);
      say('Copied. Paste it anywhere.');
    } catch { /* closed the share sheet */ }
    return;
  }
  try { await Share.share({ message }); } catch { say('Sharing is not available here'); }
}
