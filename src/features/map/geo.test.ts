import type { MapDay } from '@/types/trip';

import { boundsOf, routeLines, stopLabel, visibleStops } from './geo';

const point = (name: string, lng: number, lat: number, optional?: boolean) => ({ name, lng, lat, url: '', optional });

const day = (n: number, points: ReturnType<typeof point>[]): MapDay => ({
  day: n,
  color: '#fff',
  date: '',
  title: '',
  routeUrl: '',
  routeLabel: null,
  cardTitle: '',
  cardRoute: '',
  cardLinkLabel: '',
  cardLinkUrl: '',
  points,
});

const hotel = point('hotel', 135.49, 34.64);
const days = [day(1, [hotel, point('a', 135.5, 34.66)]), day(2, [hotel, point('b', 135.52, 34.68), point('alt', 135.6, 34.7, true)])];

describe('visibleStops', () => {
  it('returns only the selected day', () => {
    expect(visibleStops(days, 2).map((stop) => stop.point.name)).toEqual(['hotel', 'b', 'alt']);
  });

  it('draws a place shared by several days once in the whole-trip view', () => {
    const stops = visibleStops(days, 'all');
    expect(stops.map((stop) => stop.point.name)).toEqual(['hotel', 'a', 'b', 'alt']);
    expect(stops[0].day).toBe(1);
  });
});

it('leaves optional stops out of the route line', () => {
  const [line] = routeLines(days, 2).features;
  expect(line.geometry.coordinates).toEqual([
    [135.49, 34.64],
    [135.52, 34.68],
  ]);
});

it('computes west-south-east-north bounds', () => {
  expect(boundsOf(days[0].points)).toEqual([135.49, 34.64, 135.5, 34.66]);
  expect(boundsOf([])).toBeNull();
});

it('labels stops from 01', () => {
  expect(stopLabel(0)).toBe('01');
});
