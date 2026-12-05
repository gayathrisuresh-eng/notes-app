import { Alert, Platform } from 'react-native';

export async function authenticate(reason = 'Unlock your private note') {
  if (Platform.OS === 'web') return true; // no biometrics in the browser

  try {
    const LocalAuthentication = require('expo-local-authentication');
    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: reason,
      cancelLabel: 'Cancel',
    });
    if (result.success) return true;

    if (['not_enrolled', 'passcode_not_set', 'not_available'].includes(result.error)) {
      Alert.alert(
        'Screen lock needed',
        'Set up a fingerprint, PIN or pattern in your phone Settings to open private notes.'
      );
    }
    return false;
  } catch (e) {
    console.log('Auth error', e);
    return false;
  }
}