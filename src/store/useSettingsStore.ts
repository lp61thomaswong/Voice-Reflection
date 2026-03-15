import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';

interface SettingsStore {
  dailyReminderEnabled: boolean;
  weeklyReminderEnabled: boolean;
  dailyReminderHour: number;
  dailyReminderMinute: number;
  loaded: boolean;
  loadSettings: () => Promise<void>;
  setDailyReminder: (enabled: boolean, hour?: number, minute?: number) => Promise<void>;
  setWeeklyReminder: (enabled: boolean) => Promise<void>;
}

const SETTINGS_KEY = 'app_settings';

export const useSettingsStore = create<SettingsStore>((set, get) => ({
  dailyReminderEnabled: true,
  weeklyReminderEnabled: true,
  dailyReminderHour: 20,
  dailyReminderMinute: 0,
  loaded: false,

  loadSettings: async () => {
    const raw = await SecureStore.getItemAsync(SETTINGS_KEY);
    if (raw) {
      const saved = JSON.parse(raw);
      set({ ...saved, loaded: true });
    } else {
      set({ loaded: true });
    }
  },

  setDailyReminder: async (enabled, hour, minute) => {
    const state = get();
    const next = {
      dailyReminderEnabled: enabled,
      dailyReminderHour: hour ?? state.dailyReminderHour,
      dailyReminderMinute: minute ?? state.dailyReminderMinute,
    };
    set(next);
    await SecureStore.setItemAsync(SETTINGS_KEY, JSON.stringify({ ...get() }));
  },

  setWeeklyReminder: async (enabled) => {
    set({ weeklyReminderEnabled: enabled });
    await SecureStore.setItemAsync(SETTINGS_KEY, JSON.stringify({ ...get() }));
  },
}));
