import { Alert, Platform } from 'react-native';

/** Show a blocking message. `Alert` is a no-op on web, so fall back to the browser dialog. */
export function notify(message: string): void {
  if (Platform.OS === 'web') window.alert(message);
  else Alert.alert(message);
}

/** Ask a yes/no question; resolves to `true` when confirmed. */
export function confirm(message: string): Promise<boolean> {
  if (Platform.OS === 'web') return Promise.resolve(window.confirm(message));
  return new Promise((resolve) => {
    Alert.alert('', message, [
      { text: '取消', style: 'cancel', onPress: () => resolve(false) },
      { text: '確定', onPress: () => resolve(true) },
    ]);
  });
}
