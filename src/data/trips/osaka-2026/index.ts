import type { ChecklistSeed, Trip, TripBundle, TripDay, TripMapData } from '@/types/trip';

import checklist from './checklist.json';
import day01 from './days/day-01.json';
import day02 from './days/day-02.json';
import day03 from './days/day-03.json';
import day04 from './days/day-04.json';
import day05 from './days/day-05.json';
import day06 from './days/day-06.json';
import day07 from './days/day-07.json';
import day08 from './days/day-08.json';
import map from './map.json';
import trip from './trip.json';

// TypeScript widens JSON literals (`"move"` becomes `string`), so the files
// cannot be checked against the union types at compile time. The casts are
// backed by `trip-content.test.ts`, which validates the same files at runtime.
export const osaka2026: TripBundle = {
  trip: trip as unknown as Trip,
  days: [day01, day02, day03, day04, day05, day06, day07, day08] as unknown as TripDay[],
  map: map as unknown as TripMapData,
  checklist: checklist as unknown as ChecklistSeed,
  card: {
    period: '2026 · 關西八日旅行',
    description: '古都散步、USJ、河畔咖啡與梅田購物。',
    tags: ['每日時間軸', '互動街道地圖', '20% 時間緩衝'],
  },
};
