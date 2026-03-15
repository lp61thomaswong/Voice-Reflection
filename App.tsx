import 'react-native-gesture-handler';
import React, { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { StyleSheet } from 'react-native';
import { AppNavigator } from './src/navigation/AppNavigator';
import { initDatabase } from './src/services/database';
import { requestNotificationPermission, scheduleDailyReminder, scheduleWeeklyReminder } from './src/services/notifications';
import { Colors } from './src/constants/theme';

export default function App() {
  useEffect(() => {
    async function bootstrap() {
      // Initialize SQLite database
      await initDatabase();

      // Request notification permissions and schedule reminders
      const granted = await requestNotificationPermission();
      if (granted) {
        await scheduleDailyReminder(20, 0);  // 8:00 PM daily
        await scheduleWeeklyReminder();       // Sunday 6:00 PM
      }
    }
    bootstrap().catch(console.error);
  }, []);

  return (
    <GestureHandlerRootView style={styles.root}>
      <StatusBar style="dark" backgroundColor={Colors.surface} />
      <AppNavigator />
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});
