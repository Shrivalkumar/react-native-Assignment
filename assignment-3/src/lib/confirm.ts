import { Alert, Platform } from 'react-native';

type ConfirmOptions = {
  title: string;
  message: string;
  confirmText: string;
  onConfirm: () => void;
};

// Native: a two-button Alert with a destructive confirm action.
// Web: react-native-web's Alert.alert is a no-op, so the browser's confirm() dialog is used
// instead. Without this, "Clear cart" would silently do nothing on web.
export function confirmDestructive({ title, message, confirmText, onConfirm }: ConfirmOptions) {
  if (Platform.OS === 'web') {
    if (globalThis.confirm?.(`${title}\n\n${message}`)) onConfirm();
    return;
  }

  Alert.alert(title, message, [
    { text: 'Cancel', style: 'cancel' },
    { text: confirmText, style: 'destructive', onPress: onConfirm },
  ]);
}
