import { AppText } from '@/components/ui/AppText';
import { PageHeading } from '@/components/ui/PageHeading';
import { Screen } from '@/components/ui/Screen';
import { GuideList } from '@/features/guides/GuideList';
import { useTrip } from '@/features/trip/TripContext';

import { ChecklistSection } from './ChecklistSection';

export function PrepareScreen() {
  const { trip, checklist } = useTrip();
  const page = trip.prepare;
  return (
    <Screen>
      <PageHeading kicker={page.kicker} title={page.title} lead={page.lead} />
      <ChecklistSection tripId={trip.id} seed={checklist} />
      <AppText size="sm" tone="muted">
        {page.caption}
      </AppText>
      <GuideList guides={page.guides} />
    </Screen>
  );
}
