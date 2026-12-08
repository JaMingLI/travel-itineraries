import { createContext, type ReactNode, useContext, useMemo, useState } from 'react';

import type { TripBundle, TripDay } from '@/types/trip';

interface TripContextValue extends TripBundle {
  /** The day shared by the itinerary and map tabs, so switching tabs keeps your place. */
  selectedDay: TripDay;
  selectDay: (day: number) => void;
}

const TripContext = createContext<TripContextValue | null>(null);

export function TripProvider({ bundle, children }: { bundle: TripBundle; children: ReactNode }) {
  const [dayNumber, setDayNumber] = useState(bundle.days[0].day);
  const value = useMemo<TripContextValue>(
    () => ({
      ...bundle,
      selectedDay: bundle.days.find((day) => day.day === dayNumber) ?? bundle.days[0],
      selectDay: setDayNumber,
    }),
    [bundle, dayNumber],
  );
  return <TripContext.Provider value={value}>{children}</TripContext.Provider>;
}

export function useTrip(): TripContextValue {
  const value = useContext(TripContext);
  if (!value) throw new Error('useTrip must be used inside a TripProvider');
  return value;
}
