import type { TripMapData } from '@/types/trip';

import type { MapSelection } from './geo';

export interface StopRef {
  day: number;
  index: number;
}

/** Contract implemented by both `TripMap.tsx` (native) and `TripMap.web.tsx`. */
export interface TripMapProps {
  data: TripMapData;
  selection: MapSelection;
  /** The stop to centre on, or `null` to frame the whole selection. */
  focus: StopRef | null;
  /** Bumped by the parent to re-frame the selection on demand. */
  fitRequest: number;
  onSelectStop: (stop: StopRef) => void;
}

export const FOCUS_ZOOM = 16.3;
export const ROUTE_COLOR = '#8ab4f8';
