import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  FlatList,
  RefreshControl,
} from 'react-native';
import { useApp } from '../context/AppContext';

import GroupCard from '../components/GroupCard';
import EmptyState from '../components/EmptyState';
import { SafeAreaView } from 'react-native-safe-area-context';

const SORT_OPTIONS = [
  { value: 'activity', label: 'Recent Activity' },
  { value: 'name', label: 'Name' },
  { value: 'balance', label: 'Balance' },
  { value: 'spent', label: 'Total Spent' },
];

const HomeScreen = ({ navigation }) => {

  // из контекста (должно быть в AppProvider)
  const { groups, deleteGroup, updateGroup } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [sortBy, setSortBy] = useState('activity');
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    // если у тебя есть реальная синхронизация/загрузка — вызывай тут
    // await fetchGroups();
    setTimeout(() => {
      setIsRefreshing(false);
    }, 700);
  };

  const handleDelete = (id) => {
    deleteGroup(id);
  };

  const handleEdit = (id) => {
    navigation.navigate('EditGroup', { id });
  };

  const handleArchive = (id) => {
    // архив — это просто обновление поля, если нужно
    updateGroup(id, { archived: true });
  };

  const sortGroups = (groupsToSort) => {
    const sorted = [...groupsToSort];

    switch (sortBy) {
      case 'name':
        return sorted.sort((a, b) => (a.name || '').localeCompare(b.name || ''));

      case 'balance':
        return sorted.sort((a, b) => Math.abs(b.yourBalance || 0) - Math.abs(a.yourBalance || 0));

      case 'spent':
        return sorted.sort((a, b) => (b.totalSpent || 0) - (a.totalSpent || 0));

      case 'activity':
      default:
        // если у тебя есть lastActivityDate / updatedAt — сортируй по нему
        // иначе просто возвращаем как есть
        return sorted;
    }
  };

  const filteredGroups = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = q
      ? groups.filter((g) => (g.name || '').toLowerCase().includes(q))
      : groups;

    return sortGroups(list);
  }, [groups, searchQuery, sortBy]);

  const renderHeader = () => {
    return (
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.title}>Groups</Text>
            <Text style={styles.subTitle}>
              {groups.length} {groups.length === 1 ? 'group' : 'groups'}
            </Text>
          </View>

          <View style={styles.headerBtns}>
            <Pressable onPress={handleRefresh} style={styles.iconBtn}>
              <Text style={styles.iconBtnText}>↻</Text>
            </Pressable>

            <Pressable
              onPress={() => navigation.navigate('CreateGroup')}
              style={[styles.iconBtn, styles.addBtn]}
            >
              <Text style={[styles.iconBtnText, { color: '#fff' }]}>＋</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.searchWrap}>
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search groups..."
            placeholderTextColor="#9CA3AF"
            style={styles.searchInput}
          />

          <View style={styles.searchActions}>
            {!!searchQuery && (
              <Pressable onPress={() => setSearchQuery('')} style={styles.smallBtn}>
                <Text style={styles.smallBtnText}>✕</Text>
              </Pressable>
            )}

            <Pressable
              onPress={() => setShowFilters((p) => !p)}
              style={[
                styles.smallBtn,
                showFilters && { backgroundColor: '#14B8A6' },
              ]}
            >
              <Text style={[styles.smallBtnText, showFilters && { color: '#fff' }]}>≡</Text>
            </Pressable>
          </View>
        </View>

        {showFilters && (
          <View style={styles.filters}>
            <Text style={styles.filtersTitle}>Sort by</Text>
            <View style={styles.filtersRow}>
              {SORT_OPTIONS.map((opt) => {
                const active = sortBy === opt.value;
                return (
                  <Pressable
                    key={opt.value}
                    onPress={() => setSortBy(opt.value)}
                    style={[
                      styles.filterChip,
                      active && styles.filterChipActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.filterChipText,
                        active && styles.filterChipTextActive,
                      ]}
                    >
                      {opt.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        )}
      </View>
    );
  };

  const renderEmpty = () => {
    if (searchQuery.trim()) {
      return (
        <View style={styles.center}>
          <Text style={styles.emptyTitle}>No groups found</Text>
          <Text style={styles.emptyDesc}>Nothing found for "{searchQuery}"</Text>
        </View>
      );
    }

    return (
      <EmptyState
        title="No groups yet"
        description="Create your first group to start splitting expenses"
        actionLabel="Create Group"
        onAction={() => navigation.navigate('CreateGroup')}
      />
    );
  };

  const renderItem = ({ item }) => {
    return (
      <GroupCard
        group={item}
        onClick={() => navigation.navigate('GroupDetail', { id: item.id })}
        onDelete={handleDelete}
        onEdit={handleEdit}
        onArchive={handleArchive}
      />
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {renderHeader()}

      <FlatList
        data={filteredGroups}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={filteredGroups.length ? styles.list : styles.listEmpty}
        ListEmptyComponent={renderEmpty}
        refreshControl={
          <RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} />
        }
      />
    </SafeAreaView>
  );
};

export default HomeScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },

  header: {
    paddingTop: 52,
    paddingHorizontal: 20,
    paddingBottom: 14,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },

  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },

  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#111827',
  },

  subTitle: {
    marginTop: 4,
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '600',
  },

  headerBtns: {
    flexDirection: 'row',
    gap: 10,
  },

  iconBtn: {
    width: 42,
    height: 42,
    borderRadius: 999,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },

  addBtn: {
    backgroundColor: '#14B8A6',
  },

  iconBtnText: {
    fontSize: 20,
    fontWeight: '900',
    color: '#111827',
  },

  searchWrap: {
    position: 'relative',
    justifyContent: 'center',
  },

  searchInput: {
    width: '100%',
    paddingLeft: 14,
    paddingRight: 96,
    paddingVertical: 12,
    borderRadius: 14,
    backgroundColor: '#F3F4F6',
    fontSize: 15,
    color: '#111827',
    fontWeight: '600',
  },

  searchActions: {
    position: 'absolute',
    right: 10,
    top: 0,
    bottom: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },

  smallBtn: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: '#E5E7EB',
    alignItems: 'center',
    justifyContent: 'center',
  },

  smallBtnText: {
    fontSize: 16,
    fontWeight: '900',
    color: '#111827',
  },

  filters: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },

  filtersTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#374151',
    marginBottom: 10,
  },

  filtersRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },

  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 999,
    backgroundColor: '#F3F4F6',
  },

  filterChipActive: {
    backgroundColor: '#14B8A6',
  },

  filterChipText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#374151',
  },

  filterChipTextActive: {
    color: '#FFFFFF',
  },

  list: {
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 20,
    gap: 12,
  },

  listEmpty: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 40,
  },

  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },

  emptyTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#111827',
    marginBottom: 8,
  },

  emptyDesc: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
    textAlign: 'center',
  },
});
