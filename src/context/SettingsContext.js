import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { initNotifications, scheduleDailyReminder, cancelAllReminders } from '../helpers/notifeeNotifications';

const SettingsContext = createContext();

const STORAGE_KEY = 'splitpay_settings_v1';

const safeBool = (v) => !!v;
const safeStr = (v, fallback = '') => (typeof v === 'string' ? v : fallback);

const DEFAULTS = {
  profile: {
    name: 'John Doe',
    email: 'john.doe@example.com',
    phone: '',
    avatarUri: '',
  },
  defaultCurrency: 'USD',
  language: 'English',

  notificationsEnabled: false,
  reminderTime: '09:00',

  faceIdEnabled: false,
};

export const SettingsProvider = ({ children }) => {
  const [loaded, setLoaded] = useState(false);

  const [profile, setProfile] = useState(DEFAULTS.profile);
  const [defaultCurrency, setDefaultCurrency] = useState(DEFAULTS.defaultCurrency);
  const [language, setLanguage] = useState(DEFAULTS.language);

  const [notificationsEnabled, setNotificationsEnabled] = useState(DEFAULTS.notificationsEnabled);
  const [reminderTime, setReminderTime] = useState(DEFAULTS.reminderTime);

  const [faceIdEnabled, setFaceIdEnabled] = useState(DEFAULTS.faceIdEnabled);

  // LOAD
  useEffect(() => {
    const load = async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);

          const p = parsed?.profile || {};
          setProfile({
            name: safeStr(p?.name, DEFAULTS.profile.name),
            email: safeStr(p?.email, DEFAULTS.profile.email),
            phone: safeStr(p?.phone, DEFAULTS.profile.phone),
            avatarUri: safeStr(p?.avatarUri, DEFAULTS.profile.avatarUri),
          });

          setDefaultCurrency(safeStr(parsed?.defaultCurrency, DEFAULTS.defaultCurrency));
          setLanguage(safeStr(parsed?.language, DEFAULTS.language));

          setNotificationsEnabled(safeBool(parsed?.notificationsEnabled));
          setReminderTime(safeStr(parsed?.reminderTime, DEFAULTS.reminderTime));

          setFaceIdEnabled(safeBool(parsed?.faceIdEnabled));
        }
      } catch (e) {
        console.log('Settings load error:', e);
      } finally {
        setLoaded(true);
      }
    };

    load();
  }, []);

  // SAVE
  useEffect(() => {
    if (!loaded) return;

    const save = async () => {
      try {
        const payload = JSON.stringify({
          profile,
          defaultCurrency,
          language,
          notificationsEnabled,
          reminderTime,
          faceIdEnabled,
        });
        await AsyncStorage.setItem(STORAGE_KEY, payload);
      } catch (e) {
        console.log('Settings save error:', e);
      }
    };

    save();
  }, [loaded, profile, defaultCurrency, language, notificationsEnabled, reminderTime, faceIdEnabled]);

  // -------- Actions --------

  const updateProfile = (patch) => {
    setProfile((prev) => ({
      ...prev,
      ...patch,
    }));
  };

  const updateDefaultCurrency = (code) => {
    setDefaultCurrency(safeStr(code, DEFAULTS.defaultCurrency));
  };

  const updateLanguage = (lang) => {
    setLanguage(safeStr(lang, DEFAULTS.language));
  };

  const toggleFaceId = () => setFaceIdEnabled((p) => !p);

  const toggleNotifications = async () => {
    const next = !notificationsEnabled;
    setNotificationsEnabled(next);

    try {
      if (next) {
        await initNotifications();
        await scheduleDailyReminder(reminderTime);
      } else {
        await cancelAllReminders();
      }
    } catch (e) {
      console.log('toggleNotifications error:', e);
    }
  };

  const updateReminderTime = async (time) => {
    const t = safeStr(time, DEFAULTS.reminderTime);
    setReminderTime(t);

    // если включены уведомления — пересоздаём ежедневный триггер
    try {
      if (notificationsEnabled) {
        await initNotifications();
        await scheduleDailyReminder(t);
      }
    } catch (e) {
      console.log('updateReminderTime error:', e);
    }
  };

  const value = useMemo(
    () => ({
      loaded,

      profile,
      defaultCurrency,
      language,

      notificationsEnabled,
      reminderTime,

      faceIdEnabled,

      updateProfile,
      updateDefaultCurrency,
      updateLanguage,

      toggleNotifications,
      updateReminderTime,

      toggleFaceId,
    }),
    [loaded, profile, defaultCurrency, language, notificationsEnabled, reminderTime, faceIdEnabled]
  );

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
};

export const useSettings = () => useContext(SettingsContext);
