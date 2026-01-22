import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  useColorScheme,
  Image,
  Alert,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useApp } from '../context/AppContext';
import { useSettings } from '../context/SettingsContext';
import { SafeAreaView } from 'react-native-safe-area-context';

const formatMoney = (n) => {
  const v = Number(n);
  if (!Number.isFinite(v)) return '0';
  // без Intl, чтобы на андроиде не ловить сюрпризы
  return `${Math.round(v)}`; // можно заменить на toFixed(2) если нужно
};

const initials = (name) => {
  const s = (name || '').trim();
  if (!s) return 'JD';
  const parts = s.split(' ').filter(Boolean);
  const a = (parts[0] || '').charAt(0).toUpperCase();
  const b = (parts[1] || '').charAt(0).toUpperCase();
  return `${a}${b || ''}`.slice(0, 2);
};

const StatCard = ({ label, value, colors, isDark, iconText }) => {
  return (
    <View style={[styles.statCard, { backgroundColor: isDark ? '#111827' : '#FFFFFF', borderColor: isDark ? '#1F2937' : '#E5E7EB' }]}>
      <LinearGradient colors={colors} style={styles.statIcon}>
        <Text style={styles.statIconText}>{iconText}</Text>
      </LinearGradient>
      <Text style={[styles.statValue, { color: isDark ? '#FFFFFF' : '#111827' }]}>{value}</Text>
      <Text style={[styles.statLabel, { color: isDark ? '#9CA3AF' : '#6B7280' }]}>{label}</Text>
    </View>
  );
};

const Row = ({ title, desc, value, onPress, isDark }) => {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.row, { opacity: pressed ? 0.8 : 1, borderBottomColor: isDark ? '#1F2937' : '#E5E7EB' }]}
    >
      <View style={{ flex: 1 }}>
        <Text style={[styles.rowTitle, { color: isDark ? '#FFFFFF' : '#111827' }]}>{title}</Text>
        {!!desc && <Text style={[styles.rowDesc, { color: isDark ? '#9CA3AF' : '#6B7280' }]}>{desc}</Text>}
      </View>

      {!!value && <Text style={[styles.rowValue, { color: isDark ? '#9CA3AF' : '#6B7280' }]}>{value}</Text>}
      <Text style={[styles.rowChevron, { color: isDark ? '#6B7280' : '#9CA3AF' }]}>›</Text>
    </Pressable>
  );
};

const Section = ({ title, children, isDark }) => {
  return (
    <View style={{ marginBottom: 14 }}>
      <Text style={[styles.sectionTitle, { color: isDark ? '#9CA3AF' : '#6B7280' }]}>{title}</Text>
      <View style={[styles.sectionCard, { backgroundColor: isDark ? '#111827' : '#FFFFFF', borderColor: isDark ? '#1F2937' : '#E5E7EB' }]}>
        {children}
      </View>
    </View>
  );
};

const ProfileScreen = ({ navigation }) => {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';

  const { groups, expenses } = useApp();
  const { profile, defaultCurrency, language } = useSettings();

  const stats = useMemo(() => {
    const groupsCount = (groups || []).length;

    const expensesCount = (expenses || []).length;

    const totalSpent = (expenses || []).reduce((sum, e) => sum + (Number(e?.amount) || 0), 0);

    return {
      groupsCount: String(groupsCount),
      expensesCount: String(expensesCount),
      totalSpent: `$${formatMoney(totalSpent)}`,
    };
  }, [groups, expenses]);

  const handleLogout = () => {
    Alert.alert('Logout', 'Add your logout logic here.');
  };

  const bg = isDark ? '#030712' : '#F9FAFB';

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: bg }]}>
      <ScrollView contentContainerStyle={styles.scroll}>

        {/* HEADER */}
        <LinearGradient colors={['#14B8A6', '#3B82F6']} style={styles.header}>
          <Text style={styles.headerTitle}>Profile</Text>

          <View style={styles.profileBlock}>
            <Pressable
              onPress={() => Alert.alert('Avatar', 'Here you can open image picker later')}
              style={({ pressed }) => [styles.avatarWrap, pressed && { opacity: 0.9 }]}
            >
              {profile?.avatarUri ? (
                <Image source={{ uri: profile.avatarUri }} style={styles.avatarImg} />
              ) : (
                <View style={styles.avatarFallback}>
                  <Text style={styles.avatarText}>{initials(profile?.name)}</Text>
                </View>
              )}
              <View style={styles.cameraDot}>
                <Text style={styles.cameraDotText}>📷</Text>
              </View>
            </Pressable>

            <Text style={styles.name}>{profile?.name || 'User'}</Text>
            <Text style={styles.email}>{profile?.email || ''}</Text>

            <Pressable
              onPress={() => navigation?.navigate?.('EditProfile')}
              style={({ pressed }) => [styles.editBtn, pressed && { opacity: 0.85 }]}
            >
              <Text style={styles.editBtnText}>✏️ Edit Profile</Text>
            </Pressable>
          </View>
        </LinearGradient>

        {/* STATS */}
        <View style={styles.statsRow}>
          <StatCard
            label="Groups"
            value={stats.groupsCount}
            colors={['#3B82F6', '#8B5CF6']}
            isDark={isDark}
            iconText="👥"
          />
          <StatCard
            label="Expenses"
            value={stats.expensesCount}
            colors={['#22C55E', '#14B8A6']}
            isDark={isDark}
            iconText="🧾"
          />
          <StatCard
            label="Total Spent"
            value={stats.totalSpent}
            colors={['#F97316', '#EC4899']}
            isDark={isDark}
            iconText="📈"
          />
        </View>

        {/* SECTIONS */}
        <Section title="ACCOUNT" isDark={isDark}>
          <Row
            title="Personal Information"
            desc="Name, email, phone"
            onPress={() => navigation?.navigate?.('EditProfile')}
            isDark={isDark}
          />
          <Row
            title="Default Currency"
            desc="Used for new groups"
            value={defaultCurrency}
            onPress={() => navigation?.navigate?.('CurrencySettings')}
            isDark={isDark}
          />
          <Row
            title="Language"
            desc="App language"
            value={language}
            onPress={() => navigation?.navigate?.('LanguageSettings')}
            isDark={isDark}
          />
        </Section>

        <Section title="SECURITY & PRIVACY" isDark={isDark}>
          <Row
            title="Privacy & Security"
            desc="Manage your data"
            onPress={() => navigation?.navigate?.('PrivacySecurity')}
            isDark={isDark}
          />
        </Section>

        <Section title="LEGAL" isDark={isDark}>
          <Row
            title="Privacy Policy"
            desc="How we handle your data"
            onPress={() => navigation?.navigate?.('PrivacyPolicy')}
            isDark={isDark}
          />
          <Row
            title="Terms of Use"
            desc="Our terms and conditions"
            onPress={() => navigation?.navigate?.('TermsOfUse')}
            isDark={isDark}
          />
        </Section>

        {/* LOGOUT */}
        <Pressable
          onPress={handleLogout}
          style={({ pressed }) => [styles.logoutBtn, pressed && { opacity: 0.85 }]}
        >
          <Text style={styles.logoutIcon}>⎋</Text>
          <Text style={styles.logoutText}>Log Out</Text>
        </Pressable>

        <Text style={[styles.version, { color: isDark ? '#6B7280' : '#9CA3AF' }]}>
          Split Pay v1.0.0
        </Text>

        <View style={{ height: 28 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

export default ProfileScreen;

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingBottom: 30 },

  header: {
    // paddingTop: 54,
    paddingHorizontal: 20,
    paddingBottom: 26,
  },

  headerTitle: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: '900',
    marginBottom: 18,
  },

  profileBlock: { alignItems: 'center' },

  avatarWrap: { marginBottom: 10 },
  avatarImg: { width: 96, height: 96, borderRadius: 999, borderWidth: 4, borderColor: 'rgba(255,255,255,0.35)' },

  avatarFallback: {
    width: 96,
    height: 96,
    borderRadius: 999,
    borderWidth: 4,
    borderColor: 'rgba(255,255,255,0.35)',
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  avatarText: { color: '#FFFFFF', fontSize: 34, fontWeight: '900' },

  cameraDot: {
    position: 'absolute',
    right: 2,
    bottom: 2,
    width: 34,
    height: 34,
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
  },

  cameraDotText: { fontSize: 14 },

  name: { color: '#FFFFFF', fontSize: 22, fontWeight: '900', marginTop: 2 },
  email: { color: 'rgba(255,255,255,0.85)', fontSize: 12, fontWeight: '700', marginTop: 2, marginBottom: 12 },

  editBtn: {
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.35)',
    backgroundColor: 'rgba(255,255,255,0.18)',
  },

  editBtnText: { color: '#FFFFFF', fontSize: 13, fontWeight: '900' },

  statsRow: {
    paddingHorizontal: 20,
    marginTop: -18,
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
  },

  statCard: {
    flex: 1,
    borderRadius: 18,
    padding: 12,
    borderWidth: 1,
  },

  statIcon: {
    width: 40,
    height: 40,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },

  statIconText: { color: '#FFFFFF', fontWeight: '900' },

  statValue: { fontSize: 18, fontWeight: '900' },
  statLabel: { fontSize: 11, fontWeight: '800', marginTop: 2 },

  sectionTitle: {
    marginTop: 6,
    marginBottom: 8,
    paddingHorizontal: 20,
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 0.6,
  },

  sectionCard: {
    marginHorizontal: 20,
    borderRadius: 20,
    borderWidth: 1,
    overflow: 'hidden',
  },

  row: {
    paddingHorizontal: 14,
    paddingVertical: 14,
    borderBottomWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  rowTitle: { fontSize: 14, fontWeight: '900', marginBottom: 2 },
  rowDesc: { fontSize: 12, fontWeight: '700' },

  rowValue: { fontSize: 12, fontWeight: '900' },
  rowChevron: { fontSize: 22, fontWeight: '900' },

  logoutBtn: {
    marginTop: 8,
    marginHorizontal: 20,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#FCA5A5',
    backgroundColor: 'rgba(239,68,68,0.08)',
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 10,
  },

  logoutIcon: { color: '#EF4444', fontSize: 16, fontWeight: '900' },
  logoutText: { color: '#EF4444', fontSize: 14, fontWeight: '900' },

  version: { textAlign: 'center', marginTop: 14, fontSize: 12, fontWeight: '800' },
});
