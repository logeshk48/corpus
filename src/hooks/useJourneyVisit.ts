import { useSettings } from '@/hooks/useSettings';
import { saveSettings } from '@/services/settings';
import type { JourneyStepId } from '@/utils/journey';
import { useEffect } from 'react';

// Screens you only need to look at (Insights, Net worth) count as a tour step once opened
export function useJourneyVisit(id: JourneyStepId) {
  const { settings, loading } = useSettings();
  const j = settings.journey ?? {};
  const seen = !!j.visited?.includes(id);
  useEffect(() => {
    if (loading || seen || j.doneAt) return;
    saveSettings({ journey: { ...j, visited: [...(j.visited ?? []), id] } }).catch(() => {});
    // run once per screen visit
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, seen]);
}
