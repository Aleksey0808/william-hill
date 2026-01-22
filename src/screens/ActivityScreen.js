import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  Modal,
  TouchableWithoutFeedback,
  useColorScheme,
  Image,
} from 'react-native';
import { useApp } from '../context/AppContext';
import EmptyState from '../components/EmptyState';
import { SafeAreaView } from 'react-native-safe-area-context';

const icons = {
  filter: require('../../assets/elements/filter.png'),
  plus: require('../../assets/elements/plus.png'),
  minus: require('../../assets/elements/minus.png'),
  calendar: require('../../assets/elements/calendar.png'),
  users: require('../../assets/elements/users.png'),
  x: require('../../assets/elements/x.png'),
};

const ActivityScreen = ({ navigation }) => {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';

  const { activities } = useApp(); // ожидается массив активити из контекста
  // если пока нет в контексте, можешь временно заменить на mock:
  // const activities = [];

  const [filter, setFilter] = useState('all'); // all | expense | settlement
  const [showFilters, setShowFilters] = useState(false);
  const [dateFilter, setDateFilter] = useState('all'); // all | today | week | month
  const [selectedGroup, setSelectedGroup] = useState('all');

  const groups = useMemo(() => {
    const unique = Array.from(new Set((activities || []).map((a) => a.group)));
    return ['all', ...unique];
  }, [activities]);

  const getDateFilteredActivities = () => {
    const now = new Date();
    const today = now.toISOString().split('T')[0];

    return (activities || []).filter((a) => {
      if (!a?.date) return true;

      const activityDate = new Date(a.date);
      const daysDiff = Math.floor((now.getTime() - activityDate.getTime()) / (1000 * 60 * 60 * 24));

      if (dateFilter === 'today') return a.date === today;
      if (dateFilter === 'week') return daysDiff <= 7;
      if (dateFilter === 'month') return daysDiff <= 30;

      return true;
    });
  };

  const filteredActivities = useMemo(() => {
    return getDateFilteredActivities().filter((a) => {
      const typeMatch = filter === 'all' || a.type === filter;
      const groupMatch = selectedGroup === 'all' || a.group === selectedGroup;
      return typeMatch && groupMatch;
    });
  }, [activities, filter, dateFilter, selectedGroup]);

  const activeFiltersCount = useMemo(() => {
    return [dateFilter !== 'all', selectedGroup !== 'all'].filter(Boolean).length;
  }, [dateFilter, selectedGroup]);

  const bg = isDark ? '#030712' : '#F9FAFB';
  const cardBg = isDark ? '#111827' : '#FFFFFF';
  const border = isDark ? '#1F2937' : '#E5E7EB';
  const text = isDark ? '#FFFFFF' : '#111827';
  const sub = isDark ? '#9CA3AF' : '#6B7280';

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: bg }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: cardBg, borderBottomColor: border }]}>
        <View style={styles.headerRow}>
          <Text style={[styles.title, { color: text }]}>Activity</Text>

          <Pressable
            onPress={() => setShowFilters(true)}
            style={[
              styles.filterBtn,
              {
                backgroundColor: showFilters || activeFiltersCount > 0 ? '#14B8A6' : isDark ? '#1F2937' : '#F3F4F6',
              },
            ]}
          >
            <Image
              source={icons.filter}
              style={[
                styles.filterIcon,
                { tintColor: showFilters || activeFiltersCount > 0 ? '#FFFFFF' : isDark ? '#9CA3AF' : '#6B7280' },
              ]}
            />
            {activeFiltersCount > 0 && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{activeFiltersCount}</Text>
              </View>
            )}
          </Pressable>
        </View>

        {/* Type Tabs */}
        <View style={styles.tabsRow}>
          {['all', 'expense', 'settlement'].map((f) => {
            const selected = filter === f;
            return (
              <Pressable
                key={f}
                onPress={() => setFilter(f)}
                style={[
                  styles.tab,
                  {
                    backgroundColor: selected ? '#14B8A6' : isDark ? '#1F2937' : '#F3F4F6',
                  },
                ]}
              >
                <Text style={[styles.tabText, { color: selected ? '#FFFFFF' : sub }]}>
                  {f.charAt(0).toUpperCase() + f.slice(1)}s
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* Feed */}
      <ScrollView contentContainerStyle={styles.feed} keyboardShouldPersistTaps="handled">
        {filteredActivities.length === 0 ? (
          <EmptyState
            icon={icons.plus}
            title="No activity yet"
            description="Activity from all your groups will appear here"
          />
        ) : (
          <View style={{ gap: 12 }}>
            {filteredActivities.map((activity) => {
              const isExpense = activity.type === 'expense';
              // const dateObj = new Date(activity.time);
              // const time = dateObj.toISOString().slice(11, 16);
              // console.log('activity.time', time)
              console.log(activity)

              return (
                <View
                  key={activity.id}
                  style={[
                    styles.card,
                    {
                      backgroundColor: cardBg,
                      borderColor: border,
                    },
                  ]}
                >
                  <View style={styles.cardRow}>
                    <View
                      style={[
                        styles.typeCircle,
                        {
                          backgroundColor: isExpense
                            ? isDark
                              ? '#052E1A'
                              : '#DCFCE7'
                            : isDark
                            ? '#3F1D1D'
                            : '#FEE2E2',
                        },
                      ]}
                    >
                      <Image
                        source={isExpense ? icons.plus : icons.minus}
                        style={{
                          width: 22,
                          height: 22,
                          tintColor: isExpense ? '#22C55E' : '#EF4444',
                        }}
                      />
                    </View>

                    <View style={{ flex: 1 }}>
                      <Text style={[styles.cardText, { color: text }]}>
                        <Text style={{ fontWeight: '900' }}>{activity.user}</Text> {activity.action}{' '}
                        {!!activity.item && <Text style={{ fontWeight: '900' }}>{activity.item}</Text>}
                        {activity.type === 'settlement' ? ' up' : ''}
                      </Text>

                      <Text
                        style={[
                          styles.amount,
                          {
                            color: isExpense ? '#22C55E' : '#EF4444',
                          },
                        ]}
                      >
                        {isExpense ? '+' : '-'}${Number(activity.amount).toFixed(2)}
                      </Text>

                      <View style={styles.metaRow}>
                        <View
                          style={[
                            styles.groupPill,
                            { backgroundColor: isDark ? '#1F2937' : '#F3F4F6' },
                          ]}
                        >
                          <Text style={{ fontSize: 12, fontWeight: '800', color: sub }}>
                            {activity.group}
                          </Text>
                        </View>

                        <Text style={{ fontSize: 13, fontWeight: '600', color: isDark ? '#6B7280' : '#9CA3AF' }}>
                          {/* {time} */}
                        </Text>
                      </View>
                    </View>
                  </View>
                </View>
              );
            })}
          </View>
        )}

        <View style={{ height: 110 }} />
      </ScrollView>

      {/* Filters Modal */}
      <Modal
        visible={showFilters}
        transparent
        animationType="fade"
        onRequestClose={() => setShowFilters(false)}
      >
        <TouchableWithoutFeedback onPress={() => setShowFilters(false)}>
          <View style={styles.modalOverlay}>
            <TouchableWithoutFeedback>
              <View
                style={[
                  styles.modal,
                  {
                    backgroundColor: cardBg,
                    borderColor: border,
                  },
                ]}
              >
                <View style={styles.modalHeader}>
                  <Text style={[styles.modalTitle, { color: text }]}>Filters</Text>
                  <Pressable onPress={() => setShowFilters(false)} style={styles.modalClose}>
                    <Image source={icons.x} style={{ width: 16, height: 16, tintColor: sub }} />
                  </Pressable>
                </View>

                {/* Date Filter */}
                <View style={styles.modalBlock}>
                  <View style={styles.modalBlockHeader}>
                    <View style={styles.modalLabelRow}>
                      <Image source={icons.calendar} style={{ width: 16, height: 16, tintColor: sub }} />
                      <Text style={[styles.modalLabel, { color: sub }]}>Time Period</Text>
                    </View>

                    {dateFilter !== 'all' && (
                      <Pressable onPress={() => setDateFilter('all')}>
                        <Text style={{ fontSize: 12, fontWeight: '900', color: '#14B8A6' }}>Clear</Text>
                      </Pressable>
                    )}
                  </View>

                  <View style={styles.gridRow}>
                    {[
                      { value: 'all', label: 'All' },
                      { value: 'today', label: 'Today' },
                      { value: 'week', label: 'Week' },
                      { value: 'month', label: 'Month' },
                    ].map((opt) => {
                      const selected = dateFilter === opt.value;
                      return (
                        <Pressable
                          key={opt.value}
                          onPress={() => setDateFilter(opt.value)}
                          style={[
                            styles.gridBtn,
                            {
                              backgroundColor: selected ? '#14B8A6' : isDark ? '#1F2937' : '#F3F4F6',
                            },
                          ]}
                        >
                          <Text style={{ color: selected ? '#FFFFFF' : sub, fontWeight: '900' }}>
                            {opt.label}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>

                {/* Group Filter */}
                <View style={styles.modalBlock}>
                  <View style={styles.modalBlockHeader}>
                    <View style={styles.modalLabelRow}>
                      <Image source={icons.users} style={{ width: 16, height: 16, tintColor: sub }} />
                      <Text style={[styles.modalLabel, { color: sub }]}>Group</Text>
                    </View>

                    {selectedGroup !== 'all' && (
                      <Pressable onPress={() => setSelectedGroup('all')}>
                        <Text style={{ fontSize: 12, fontWeight: '900', color: '#14B8A6' }}>Clear</Text>
                      </Pressable>
                    )}
                  </View>

                  <View style={styles.pillsWrap}>
                    {groups.map((g) => {
                      const selected = selectedGroup === g;
                      return (
                        <Pressable
                          key={g}
                          onPress={() => setSelectedGroup(g)}
                          style={[
                            styles.pill,
                            {
                              backgroundColor: selected ? '#14B8A6' : isDark ? '#1F2937' : '#F3F4F6',
                            },
                          ]}
                        >
                          <Text style={{ color: selected ? '#FFFFFF' : sub, fontWeight: '900' }}>
                            {g === 'all' ? 'All Groups' : g}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>

                {/* Clear All */}
                {activeFiltersCount > 0 && (
                  <Pressable
                    onPress={() => {
                      setDateFilter('all');
                      setSelectedGroup('all');
                    }}
                    style={[
                      styles.clearAll,
                      { borderColor: isDark ? '#7F1D1D' : '#FECACA' },
                    ]}
                  >
                    <Text style={{ color: '#EF4444', fontWeight: '900' }}>Clear All Filters</Text>
                  </Pressable>
                )}
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </SafeAreaView>
  );
};

export default ActivityScreen;

const styles = StyleSheet.create({
  container: { flex: 1 },

  header: {
    paddingTop: 52,
    paddingHorizontal: 20,
    paddingBottom: 14,
    borderBottomWidth: 1,
  },

  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },

  title: {
    fontSize: 26,
    fontWeight: '900',
  },

  filterBtn: {
    width: 42,
    height: 42,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },

  filterIcon: {
    width: 18,
    height: 18,
  },

  badge: {
    position: 'absolute',
    top: -4,
    right: -4,
    width: 18,
    height: 18,
    borderRadius: 999,
    backgroundColor: '#EF4444',
    alignItems: 'center',
    justifyContent: 'center',
  },

  badgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '900',
  },

  tabsRow: {
    flexDirection: 'row',
    gap: 8,
  },

  tab: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
  },

  tabText: {
    fontSize: 13,
    fontWeight: '900',
  },

  feed: {
    paddingHorizontal: 20,
    paddingTop: 14,
  },

  card: {
    padding: 14,
    borderRadius: 18,
    borderWidth: 1,
  },

  cardRow: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'flex-start',
  },

  typeCircle: {
    width: 48,
    height: 48,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },

  cardText: {
    fontSize: 14,
    fontWeight: '700',
  },

  amount: {
    fontSize: 18,
    fontWeight: '900',
    marginTop: 6,
  },

  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 10,
  },

  groupPill: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
  },

  modal: {
    width: '100%',
    borderRadius: 22,
    borderWidth: 1,
    padding: 14,
  },

  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },

  modalTitle: {
    fontSize: 18,
    fontWeight: '900',
  },

  modalClose: {
    width: 34,
    height: 34,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },

  modalBlock: {
    marginTop: 12,
  },

  modalBlockHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },

  modalLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },

  modalLabel: {
    fontSize: 13,
    fontWeight: '900',
  },

  gridRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },

  gridBtn: {
    width: '23%',
    minWidth: 78,
    paddingVertical: 12,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },

  pillsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },

  pill: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 14,
  },

  clearAll: {
    marginTop: 14,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(239,68,68,0.08)',
  },
});
