import { Linking, Platform } from 'react-native';

/**
 * Open an external link (Google Maps, official sites) outside the app.
 * On web the itinerary must stay open, so links always go to a new tab.
 */
export function openUrl(url: string): void {
  if (Platform.OS === 'web') {
    window.open(url, '_blank', 'noopener,noreferrer');
    return;
  }
  // A failed open (no handler installed) is not actionable for the reader.
  Linking.openURL(url).catch(() => {});
}
