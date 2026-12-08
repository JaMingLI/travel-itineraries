/**
 * Web map backed by MapLibre GL JS.
 *
 * The library needs `window`, so it is imported inside an effect: the page can
 * then be pre-rendered during the static export.
 */
import 'maplibre-gl/dist/maplibre-gl.css';

import type { GeoJSONSource, Map as MapLibreMap, Marker } from 'maplibre-gl';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { colors } from '@/theme/tokens';

import { boundsOf, routeLines, stopLabel, visibleStops } from './geo';
import mapStyle from './map-style.json';
import { FOCUS_ZOOM, ROUTE_COLOR, type TripMapProps } from './TripMap.types';

type MapLibre = typeof import('maplibre-gl');

/** A numbered dot. Built as plain DOM because MapLibre owns marker elements. */
function markerElement(label: string, name: string, optional: boolean, onPress: () => void): HTMLElement {
  const element = document.createElement('button');
  element.type = 'button';
  element.textContent = label;
  element.title = name;
  element.setAttribute('aria-label', name);
  Object.assign(element.style, {
    width: '28px',
    height: '28px',
    borderRadius: '50%',
    border: '2.5px solid #fff',
    background: optional ? '#5a6b85' : colors.accentStrong,
    color: '#fff',
    font: '700 10px system-ui, sans-serif',
    cursor: 'pointer',
    padding: '0',
  });
  element.addEventListener('click', (event) => {
    event.stopPropagation();
    onPress();
  });
  return element;
}

export function TripMap({ data, selection, focus, fitRequest, onSelectStop }: TripMapProps) {
  const container = useRef<HTMLDivElement>(null);
  const library = useRef<MapLibre | null>(null);
  const map = useRef<MapLibreMap | null>(null);
  const markers = useRef<Marker[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  // The latest handler, so markers never need rebuilding when the parent re-renders.
  const selectStop = useRef(onSelectStop);
  useEffect(() => {
    selectStop.current = onSelectStop;
  });

  // Create the map once.
  useEffect(() => {
    let cancelled = false;
    import('maplibre-gl')
      .then((module) => {
        if (cancelled || !container.current) return;
        const maplibre = (module.default ?? module) as MapLibre;
        library.current = maplibre;
        const instance = new maplibre.Map({
          container: container.current,
          style: mapStyle as never,
          center: data.center,
          zoom: data.zoom,
          dragRotate: false,
          pitchWithRotate: false,
          touchPitch: false,
          renderWorldCopies: false,
          // Collapsed credit: the expanded one covers a third of a phone-sized map.
          attributionControl: { compact: true },
        });
        instance.addControl(new maplibre.NavigationControl({ showCompass: false }), 'top-right');
        instance.addControl(new maplibre.ScaleControl({ unit: 'metric' }), 'bottom-left');
        instance.on('load', () => {
          instance.addSource('routes', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
          const layout = { 'line-join': 'round', 'line-cap': 'round' } as const;
          instance.addLayer({
            id: 'route-halo',
            type: 'line',
            source: 'routes',
            layout,
            paint: { 'line-color': '#ffffff', 'line-width': 6, 'line-opacity': 0.65 },
          });
          instance.addLayer({
            id: 'route-line',
            type: 'line',
            source: 'routes',
            layout,
            paint: { 'line-color': ROUTE_COLOR, 'line-width': 3.5, 'line-dasharray': [2, 2.4], 'line-opacity': 0.9 },
          });
          map.current = instance;
          setLoaded(true);
        });
      })
      .catch(() => setFailed(true));
    return () => {
      cancelled = true;
      map.current?.remove();
      map.current = null;
    };
    // The initial camera is only read once; later moves go through the effects below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Redraw route and markers when the selected day changes.
  useEffect(() => {
    const instance = map.current;
    const maplibre = library.current;
    if (!loaded || !instance || !maplibre) return;
    const all = selection === 'all';
    (instance.getSource('routes') as GeoJSONSource).setData(routeLines(data.days, selection));
    instance.setPaintProperty('route-halo', 'line-opacity', all ? 0.2 : 0.65);
    instance.setPaintProperty('route-line', 'line-opacity', all ? 0.25 : 0.9);
    markers.current.forEach((marker) => marker.remove());
    markers.current = visibleStops(data.days, selection).map((stop) =>
      new maplibre.Marker({
        element: markerElement(stopLabel(stop.index), stop.point.name, Boolean(stop.point.optional), () =>
          selectStop.current({ day: stop.day, index: stop.index }),
        ),
      })
        .setLngLat([stop.point.lng, stop.point.lat])
        .addTo(instance),
    );
  }, [loaded, data.days, selection]);

  // Move the camera: to the focused stop, or out to the whole selection.
  useEffect(() => {
    const instance = map.current;
    if (!loaded || !instance) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (focus) {
      const point = data.days.find((day) => day.day === focus.day)?.points[focus.index];
      if (point) instance.flyTo({ center: [point.lng, point.lat], zoom: FOCUS_ZOOM, duration: reduced ? 0 : 950 });
      return;
    }
    const bounds = boundsOf(visibleStops(data.days, selection).map((stop) => stop.point));
    if (bounds) instance.fitBounds(bounds, { padding: 56, maxZoom: 15, duration: reduced ? 0 : 650 });
  }, [loaded, data.days, selection, focus, fitRequest]);

  return (
    <View style={styles.stage}>
      <div ref={container} style={{ position: 'absolute', inset: 0 }} aria-label="可拖曳縮放的互動街道地圖" />
      {loaded ? null : (
        <View style={styles.overlay} pointerEvents="none">
          <AppText bold>{failed ? '街道圖暫時無法載入' : '正在載入互動街道圖'}</AppText>
          <AppText size="sm" tone="muted">
            {failed ? '請確認網路連線後重新整理。' : '正在準備沿途街道，請稍候。'}
          </AppText>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  stage: { flex: 1 },
  overlay: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.panel },
});
