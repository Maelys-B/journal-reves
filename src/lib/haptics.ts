import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

const enabled = Platform.OS !== 'web';

function ignore() {
  return undefined;
}

export function tapFeedback() {
  if (enabled) Haptics.selectionAsync().catch(ignore);
}

export function successFeedback() {
  if (enabled) {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(ignore);
  }
}

export function warningFeedback() {
  if (enabled) {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(ignore);
  }
}

export function errorFeedback() {
  if (enabled) {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(ignore);
  }
}
