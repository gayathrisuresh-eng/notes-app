import { Platform } from 'react-native';

const CHANNEL_ID = 'reminders';
const isWeb = Platform.OS === 'web';
const getNotifications = () => require('expo-notifications');

// Android needs a "channel" before it will show notifications
async function ensureChannel() {
  if (Platform.OS !== 'android') return;
  const Notifications = getNotifications();
  await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
    name: 'Note reminders',
    importance: Notifications.AndroidImportance.HIGH,
    vibrationPattern: [0, 250, 250, 250],
  });
}

// Call once when the app starts
export function setupNotifications() {
  if (isWeb) return;
  const Notifications = getNotifications();
  // What to do if a reminder arrives while the app is open: show it
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
  ensureChannel().catch((e) => console.log('Channel error', e));
}

export async function ensureNotificationPermission() {
  if (isWeb) return false;
  const Notifications = getNotifications();
  await ensureChannel();
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  const asked = await Notifications.requestPermissionsAsync();
  return asked.granted;
}

// Returns the notification id (needed later to cancel it)
export async function scheduleReminder({ title, body, date }) {
  if (isWeb) return null;
  const Notifications = getNotifications();
  return Notifications.scheduleNotificationAsync({
    content: { title, body },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date,
      channelId: CHANNEL_ID,
    },
  });
}

export async function cancelReminder(id) {
  if (isWeb || !id) return;
  try {
    await getNotifications().cancelScheduledNotificationAsync(id);
  } catch (e) {
    console.log('Cancel reminder error', e);
  }
}