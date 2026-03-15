import * as Notifications from 'expo-notifications';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

export async function requestNotificationPermission(): Promise<boolean> {
  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted';
}

export async function scheduleDailyReminder(hour: number = 20, minute: number = 0): Promise<void> {
  await Notifications.cancelScheduledNotificationAsync('daily-reflection-reminder');
  await Notifications.scheduleNotificationAsync({
    identifier: 'daily-reflection-reminder',
    content: {
      title: 'Daily Reflection',
      body: "Take a moment to reflect on today. What did you accomplish?",
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute,
    },
  });
}

export async function scheduleWeeklyReminder(): Promise<void> {
  await Notifications.cancelScheduledNotificationAsync('weekly-reflection-reminder');
  await Notifications.scheduleNotificationAsync({
    identifier: 'weekly-reflection-reminder',
    content: {
      title: 'Weekly Reflection',
      body: 'End the week with intention. Reflect on your wins and lessons.',
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
      weekday: 1, // Sunday
      hour: 18,
      minute: 0,
    },
  });
}

export async function cancelAllReminders(): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();
}
