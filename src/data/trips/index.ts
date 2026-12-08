import type { TripBundle } from '@/types/trip';

import { osaka2026 } from './osaka-2026';

/** Every published trip, newest first. Add a new trip folder and list it here. */
export const trips: TripBundle[] = [osaka2026];

export function getTrip(id: string | undefined): TripBundle | undefined {
  return trips.find((bundle) => bundle.trip.id === id);
}
