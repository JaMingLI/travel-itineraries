/** Pure geometry helpers shared by the native and web map renderers. */
import type { MapDay, MapPoint } from '@/types/trip';

export type MapSelection = number | 'all';

export interface MapStop {
  point: MapPoint;
  /** Zero-based position within its day. */
  index: number;
  day: number;
  color: string;
}

/** `[west, south, east, north]`, the order MapLibre expects. */
export type Bounds = [number, number, number, number];

export function selectedDays(days: MapDay[], selection: MapSelection): MapDay[] {
  return selection === 'all' ? days : days.filter((day) => day.day === selection);
}

/**
 * Stops to draw. In the whole-trip view a place visited on several days
 * (the hotel, hub stations) is drawn once, for the first day it appears.
 */
export function visibleStops(days: MapDay[], selection: MapSelection): MapStop[] {
  const seen = new Set<string>();
  return selectedDays(days, selection)
    .flatMap((day) => day.points.map((point, index) => ({ point, index, day: day.day, color: day.color })))
    .filter(({ point }) => {
      if (selection !== 'all') return true;
      const id = `${point.lat},${point.lng}`;
      if (seen.has(id)) return false;
      seen.add(id);
      return true;
    });
}

/** One visiting-order line per day. Optional (fallback) stops are not part of the main line. */
export function routeLines(days: MapDay[], selection: MapSelection): GeoJSON.FeatureCollection<GeoJSON.LineString> {
  return {
    type: 'FeatureCollection',
    features: selectedDays(days, selection).map((day) => ({
      type: 'Feature',
      properties: { day: day.day },
      geometry: {
        type: 'LineString',
        coordinates: day.points.filter((point) => !point.optional).map((point) => [point.lng, point.lat]),
      },
    })),
  };
}

export function boundsOf(points: MapPoint[]): Bounds | null {
  if (points.length === 0) return null;
  const lngs = points.map((point) => point.lng);
  const lats = points.map((point) => point.lat);
  return [Math.min(...lngs), Math.min(...lats), Math.max(...lngs), Math.max(...lats)];
}

/** `3` -> `03`, the label printed on a stop marker. */
export function stopLabel(index: number): string {
  return String(index + 1).padStart(2, '0');
}
