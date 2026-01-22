import notifee, {
  AndroidImportance,
  TriggerType,
  RepeatFrequency,
} from '@notifee/react-native';
import { Platform } from 'react-native';

const CHANNEL_ID = 'daily-reminder';

export const initNotifications = async () => {
  // ✅ Permission request
  await notifee.requestPermission();

  // ✅ Android channel (обязательно)
  if (Platform.OS === 'android') {
    await notifee.createChannel({
      id: CHANNEL_ID,
      name: 'Daily Reminders',
      importance: AndroidImportance.DEFAULT,
    });
  }
};

export const scheduleDailyReminder = async time => {
  if (!time) return;

  // ❗ Удаляем предыдущие напоминания, чтобы не копились
  await notifee.cancelTriggerNotifications();

  const [hour, minute] = time.split(':').map(Number);

  // ✅ Ежедневный триггер
  const trigger = {
    type: TriggerType.TIMESTAMP,
    timestamp: getNextTriggerTimestamp(hour, minute),
    repeatFrequency: RepeatFrequency.DAILY,
    alarmManager: {
      allowWhileIdle: false,
    },
  };

  await notifee.createTriggerNotification(
    {
      title: '✨ Time for kindness',
      body: 'Do one small good action today',
      android: {
        channelId: CHANNEL_ID,
        pressAction: {
          id: 'default',
        },
      },
    },
    trigger
  );
};

export const cancelAllReminders = async () => {
  await notifee.cancelTriggerNotifications();
};

/* ===== Helpers ===== */

const getNextTriggerTimestamp = (hour, minute) => {
  const now = new Date();
  const next = new Date();

  next.setHours(hour);
  next.setMinutes(minute);
  next.setSeconds(0);
  next.setMilliseconds(0);

  // если уже прошло — ставим на завтра
  if (next <= now) {
    next.setDate(next.getDate() + 1);
  }

  return next.getTime();
};
