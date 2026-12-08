/**
 * Native map (iOS / Android) backed by MapLibre Native.
 * Needs a development build: MapLibre is not part of Expo Go.
 */
import { Camera, type CameraRef, GeoJSONSource, Layer, Map, Marker } from '@maplibre/maplibre-react-native';
import { useEffect, useMemo, useRef } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { colors } from '@/theme/tokens';

import { boundsOf, routeLines, stopLabel, visibleStops } from './geo';
import mapStyle from './map-style.json';
import { FOCUS_ZOOM, ROUTE_COLOR, type TripMapProps } from './TripMap.types';

const FIT_PADDING = { top: 56, right: 56, bottom: 56, left: 56 };

export function TripMap({ data, selection, focus, fitRequest, onSelectStop }: TripMapProps) {
  const camera = useRef<CameraRef>(null);
  const stops = useMemo(() => visibleStops(data.days, selection), [data.days, selection]);
  const lines = useMemo(() => routeLines(data.days, selection), [data.days, selection]);

  useEffect(() => {
    if (focus) {
      const point = data.days.find((day) => day.day === focus.day)?.points[focus.index];
      if (point) camera.current?.flyTo({ center: [point.lng, point.lat], zoom: FOCUS_ZOOM, duration: 950 });
      return;
    }
    const bounds = boundsOf(stops.map((stop) => stop.point));
    if (bounds) camera.current?.fitBounds(bounds, { padding: FIT_PADDING, duration: 650 });
  }, [data.days, stops, focus, fitRequest]);

  return (
    <Map
      style={styles.map}
      // The style ships with the app; only tiles, fonts and sprites are fetched.
      mapStyle={mapStyle as never}
      touchRotate={false}
      touchPitch={false}
      compass={false}
      logo={false}
      attribution>
      <Camera ref={camera} initialViewState={{ center: data.center, zoom: data.zoom }} />
      <GeoJSONSource id="routes" data={lines}>
        <Layer
          id="route-halo"
          type="line"
          layout={{ 'line-join': 'round', 'line-cap': 'round' }}
          paint={{ 'line-color': '#ffffff', 'line-width': 6, 'line-opacity': selection === 'all' ? 0.2 : 0.65 }}
        />
        <Layer
          id="route-line"
          type="line"
          layout={{ 'line-join': 'round', 'line-cap': 'round' }}
          paint={{
            'line-color': ROUTE_COLOR,
            'line-width': 3.5,
            'line-dasharray': [2, 2.4],
            'line-opacity': selection === 'all' ? 0.25 : 0.9,
          }}
        />
      </GeoJSONSource>
      {stops.map((stop) => {
        const focused = focus?.day === stop.day && focus.index === stop.index;
        return (
          <Marker key={`${stop.day}-${stop.index}`} lngLat={[stop.point.lng, stop.point.lat]}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={stop.point.name}
              onPress={() => onSelectStop({ day: stop.day, index: stop.index })}>
              <View style={[styles.stop, focused && styles.stopFocused, stop.point.optional && styles.stopOptional]}>
                <AppText size="xs" bold>
                  {stopLabel(stop.index)}
                </AppText>
              </View>
            </Pressable>
          </Marker>
        );
      })}
    </Map>
  );
}

const styles = StyleSheet.create({
  map: { flex: 1 },
  stop: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accentStrong,
    borderWidth: 2.5,
    borderColor: '#ffffff',
  },
  stopFocused: { transform: [{ scale: 1.25 }], backgroundColor: '#2f6fe0' },
  stopOptional: { backgroundColor: '#5a6b85' },
});
