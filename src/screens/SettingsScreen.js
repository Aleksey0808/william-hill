import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  useColorScheme,
  Image,
  TouchableOpacity,
  Linking
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient'; 
import { useSettings } from '../context/SettingsContext';
// import DateTimePickerModal from 'react-native-modal-datetime-picker';
import { SafeAreaView } from 'react-native-safe-area-context';

const SettingsScreen = ({ navigation }) => {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';

  const [pickerVisible, setPickerVisible] = useState(false);

  const {
    loaded,
    notificationsEnabled,
    reminderTime,
    faceIdEnabled,
    defaultCurrency,
    profile, 
    toggleNotifications,
    updateReminderTime,
    toggleFaceId,
  } = useSettings();

  const colors = useMemo(() => {
    const bg = isDark ? '#030712' : '#F9FAFB';
    const card = isDark ? '#111827' : '#FFFFFF';
    const border = isDark ? '#1F2937' : '#E5E7EB';
    const text = isDark ? '#FFFFFF' : '#111827';
    const muted = isDark ? '#9CA3AF' : '#6B7280';
    return { bg, card, border, text, muted };
  }, [isDark]);

  const Toggle = ({ value, onChange }) => {
      return (
        <Pressable
          onPress={onChange}
          style={[
            styles.toggle,
            { backgroundColor: value ? '#14B8A6' : isDark ? '#1F2937' : '#E5E7EB' },
          ]}
        >
          <View
            style={[
              styles.toggleDot,
              { transform: [{ translateX: value ? 18 : 0 }] },
            ]}
          />
        </Pressable>
      );
    };

  // Функция для отображения аватарки
  const renderAvatar = () => {
    if (profile.avatarUri) {
      return <Image source={{ uri: profile.avatarUri }} style={styles.avatar} />;
    }
    return (
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>
          {profile.name?.split(' ')[0]?.charAt(0) || 'A'}
        </Text>
      </View>
    );
  };

  const pad2 = (n) => String(n).padStart(2, '0');

  const timeToDate = (time) => {
    // time: 'HH:mm'
    const [h, m] = (time || '09:00').split(':').map((x) => Number(x));
    const d = new Date();
    d.setHours(Number.isFinite(h) ? h : 9);
    d.setMinutes(Number.isFinite(m) ? m : 0);
    d.setSeconds(0);
    d.setMilliseconds(0);
    return d;
  };

  const dateToTime = (date) => {
    const h = pad2(date.getHours());
    const m = pad2(date.getMinutes());
    return `${h}:${m}`;
  };

  const renderRow = ({ title, subtitle, right, onPress, disabled }) => {
      return (
        <Pressable
          onPress={disabled ? undefined : onPress}
          style={({ pressed }) => [
            styles.row,
            {
              borderBottomColor: colors.border,
              opacity: disabled ? 0.5 : pressed ? 0.8 : 1,
            },
          ]}
        >
          <View style={styles.rowLeft}>
            <Text style={[styles.rowTitle, { color: colors.text }]}>{title}</Text>
            {!!subtitle && (
              <Text style={[styles.rowSubtitle, { color: colors.muted }]}>
                {subtitle}
              </Text>
            )}
          </View>
  
          <View style={styles.rowRight}>{right}</View>
        </Pressable>
      );
    };

  if (!loaded) {
    return (
      <View style={[styles.loading, { backgroundColor: colors.bg }]}>
        <Text style={{ color: colors.muted, fontWeight: '800' }}>Loading settings...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.bg }]}>
      <ScrollView contentContainerStyle={styles.scroll}>
        {/* HEADER */}
        <View style={[styles.headerCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.title, { color: colors.text }]}>Settings</Text>

          {/* Profile */}
          <TouchableOpacity onPress={() => navigation.navigate('EditProfile')}>
            <View style={styles.profileCard}>
              {renderAvatar()}
              <View style={{ flex: 1 }}>
                <Text style={styles.profileName}>{profile.name}</Text>
                <Text style={styles.profileEmail}>{profile.email}</Text>
              </View>
              <Text style={styles.chevron}>›</Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* ACCOUNT */}
        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.muted }]}>ACCOUNT</Text>

          {renderRow({
            title: 'Default currency',
            subtitle: 'Used for new groups',
            right: (
              <View style={styles.valuePill}>
                <Text style={[styles.valueText, { color: colors.text }]}>{defaultCurrency}</Text>
                <Text style={[styles.chevronRow, { color: colors.muted }]}>›</Text>
              </View>
            ),
            onPress: () => navigation.navigate('HomeTab', { screen: 'Home' }),
          })}
        </View>

        {/* PREFERENCES */}
        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.muted }]}>PREFERENCES</Text>

          {renderRow({
            title: 'Notifications',
            subtitle: notificationsEnabled ? 'Enabled' : 'Disabled',
            right: <Toggle value={notificationsEnabled} onChange={toggleNotifications} />,
            onPress: toggleNotifications,
          })}

          {renderRow({
            title: 'Daily reminder time',
            subtitle: notificationsEnabled
              ? `Every day at ${reminderTime}`
              : 'Enable notifications to set time',
            right: <Text style={[styles.valueText, { color: colors.text }]}>{reminderTime}</Text>,
            onPress: () => setPickerVisible(true),
            disabled: !notificationsEnabled,
          })}
        </View>

        {/* LEGAL */}
        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.muted }]}>LEGAL</Text>

          {renderRow({
            title: 'Privacy Policy',
            right: <Text style={[styles.chevronRow, { color: colors.muted }]}>›</Text>,
            onPress: () => Linking.openURL('https://gameplace.digital/williamsplit-policy'),
          })}
        </View>

        <Text style={[styles.version, { color: colors.muted }]}>Split Pay v1.0.0</Text>
        <View style={{ height: 30 }} />
        {/* TIME PICKER */}
        {/* <DateTimePickerModal
          isVisible={pickerVisible}
          mode="time"
          date={timeToDate(reminderTime)}
          onConfirm={async (date) => {
            const time = dateToTime(date);
            await updateReminderTime(time);
            setPickerVisible(false);
          }}
          onCancel={() => setPickerVisible(false)}
          isDarkModeEnabled={isDark}
          confirmTextIOS="Save"
          cancelTextIOS="Cancel"
        /> */}
      </ScrollView>
    </SafeAreaView>
  );
};

export default SettingsScreen;

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingHorizontal: 20, paddingBottom: 30 },

  loading: { flex: 1, alignItems: 'center', justifyContent: 'center' },

  headerCard: {
    borderWidth: 1,
    borderRadius: 24,
    padding: 16,
    marginBottom: 12,
  },

  title: { fontSize: 28, fontWeight: '900', marginBottom: 14 },

  profileCard: {
    borderRadius: 20,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#14B8A6',
  },

  avatar: {
    width: 54,
    height: 54,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  avatarText: { color: '#FFFFFF', fontSize: 20, fontWeight: '900' },

  profileName: { color: '#FFFFFF', fontSize: 16, fontWeight: '900', marginBottom: 2 },

  profileEmail: { color: 'rgba(255,255,255,0.85)', fontSize: 12, fontWeight: '700' },

  chevron: { color: 'rgba(255,255,255,0.9)', fontSize: 26, fontWeight: '900' },

  section: {
    borderWidth: 1,
    borderRadius: 24,
    overflow: 'hidden',
    marginBottom: 12,
  },

  sectionTitle: {
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 0.6,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 8,
  },

  row: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },

  rowLeft: { flex: 1 },

  rowTitle: { fontSize: 14, fontWeight: '900', marginBottom: 3 },

  rowSubtitle: { fontSize: 12, fontWeight: '700' },

  rowRight: { alignItems: 'flex-end', justifyContent: 'center' },

  chevronRow: { fontSize: 20, fontWeight: '900' },

  valuePill: { flexDirection: 'row', alignItems: 'center', gap: 8 },

  valueText: { fontSize: 13, fontWeight: '900' },

  toggle: {
    width: 44,
    height: 26,
    borderRadius: 999,
    padding: 4,
  },

  toggleDot: {
    width: 18,
    height: 18,
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
  },

  version: {
    textAlign: 'center',
    marginTop: 10,
    fontSize: 12,
    fontWeight: '800',
    opacity: 0.8,
  },
  toggle: {
    width: 44,
    height: 26,
    borderRadius: 999,
    padding: 4,
  },

  toggleDot: {
    width: 18,
    height: 18,
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
  },
});
