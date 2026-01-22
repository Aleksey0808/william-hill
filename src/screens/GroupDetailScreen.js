import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  FlatList,
  useColorScheme,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useApp } from '../context/AppContext';

import ExpenseCard from '../components/ExpenseCard';
import BalanceRow from '../components/BalanceRow';
import EmptyState from '../components/EmptyState';
import { SafeAreaView } from 'react-native-safe-area-context';

const TABS = [
  { id: 'expenses', label: 'Expenses' },
  { id: 'balances', label: 'Balances' },
  { id: 'members', label: 'Members' },
];

const GroupDetailScreen = ({ navigation, route }) => {
  const { id } = route.params || {};
  const { groups, expenses } = useApp();

  const scheme = useColorScheme();
  const isDark = scheme === 'dark';

  const [activeTab, setActiveTab] = useState('expenses');

  const group = useMemo(() => {
    return groups.find((g) => g.id === id);
  }, [groups, id]);

  const groupExpenses = useMemo(() => {
    return expenses.filter((e) => e.groupId === id);
  }, [expenses, id]);

  const members = useMemo(() => {
    // ожидаем: [{id, name, contact}]
    if (!group?.members) return [];
    return group.members;
  }, [group]);

  const totalSpent = useMemo(() => {
    // если totalSpent хранится в группе — можно использовать group.totalSpent
    // тут считаем на лету
    return groupExpenses.reduce((sum, e) => sum + (Number(e.amount) || 0), 0);
  }, [groupExpenses]);

  const yourBalance = useMemo(() => {
    // баланс зависит от расчётов долгов
    // пока если есть group.yourBalance — используем
    return Number(group?.yourBalance || 0);
  }, [group]);

  const headerGradient = useMemo(() => {
    // если у группы есть сохранённый iconId
    const iconId = group?.iconId || 'travel';

    if (iconId === 'home') return ['#22C55E', '#14B8A6'];
    if (iconId === 'car') return ['#F97316', '#EC4899'];
    if (iconId === 'party') return ['#A855F7', '#EC4899'];
    return ['#3B82F6', '#A855F7'];
  }, [group]);

  const renderTabBar = () => {
    return (
      <View
        style={[
          styles.tabBarWrap,
          {
            backgroundColor: isDark ? '#111827' : '#FFFFFF',
            borderBottomColor: isDark ? '#1F2937' : '#E5E7EB',
          },
        ]}
      >
        <View style={[styles.tabBar, { backgroundColor: isDark ? '#1F2937' : '#F3F4F6' }]}>
          {TABS.map((t) => {
            const active = activeTab === t.id;
            return (
              <Pressable
                key={t.id}
                onPress={() => setActiveTab(t.id)}
                style={[
                  styles.tab,
                  active && { backgroundColor: isDark ? '#0B1220' : '#FFFFFF' },
                ]}
              >
                <Text
                  style={[
                    styles.tabText,
                    { color: active ? '#14B8A6' : isDark ? '#9CA3AF' : '#6B7280' },
                  ]}
                >
                  {t.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    );
  };

  const renderExpenses = () => {
    if (!groupExpenses.length) {
      return (
        <EmptyState
          icon={require('../../assets/elements/receipt.png')}
          title="No expenses yet"
          description="Add the first expense to start tracking"
          actionLabel="Add expense"
          onAction={() => navigation.navigate('AddExpense', { groupId: id })}
        />
      );
    }

    return (
      <FlatList
        data={groupExpenses}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <ExpenseCard expense={item} />}
        contentContainerStyle={styles.list}
      />
    );
  };

  const renderBalances = () => {
    // ⚠️ Тут нужна формула расчёта долгов — ты не просил, поэтому заглушка.
    // Если у тебя будет calculateBalances(groupId) — просто подставишь сюда.

    const balances = []; // пример: [{ from:'Alex', to:'Maria', amount: 12.5 }]

    if (!balances.length) {
      return (
        <EmptyState
          icon={require('../../assets/elements/scale.png')}
          title="No balances"
          description="Balances will appear after adding expenses"
        />
      );
    }

    return (
      <FlatList
        data={balances}
        keyExtractor={(item, index) => item.id || String(index)}
        renderItem={({ item }) => (
          <BalanceRow
            balance={item}
            onSettle={() => navigation.navigate('Settle', { groupId: id })}
          />
        )}
        contentContainerStyle={styles.list}
      />
    );
  };

  const renderMembers = () => {
    if (!members.length) {
      return (
        <EmptyState
          icon={require('../../assets/elements/users.png')}
          title="No members"
          description="Add members to split expenses"
          actionLabel="Edit group"
          onAction={() => navigation.navigate('EditGroup', { id })}
        />
      );
    }

    return (
      <FlatList
        data={members}
        keyExtractor={(item, index) => item.id || String(index)}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => {
          const first = (item.name || '?').charAt(0).toUpperCase();
          const isOwner = !!item.isOwner;

          return (
            <View
              style={[
                styles.memberCard,
                {
                  backgroundColor: isDark ? '#111827' : '#FFFFFF',
                  borderColor: isDark ? '#1F2937' : '#E5E7EB',
                },
              ]}
            >
              <LinearGradient
                colors={['#14B8A6', '#3B82F6']}
                style={styles.memberAvatar}
              >
                <Text style={styles.memberAvatarText}>{first}</Text>
              </LinearGradient>

              <View style={{ flex: 1 }}>
                <View style={styles.memberTopRow}>
                  <Text style={{ fontWeight: '900', color: isDark ? '#FFFFFF' : '#111827' }}>
                    {item.name}
                  </Text>

                  {isOwner && (
                    <View style={[styles.ownerBadge, { backgroundColor: isDark ? '#0B2A27' : '#CCFBF1' }]}>
                      <Text style={{ color: '#14B8A6', fontWeight: '900', fontSize: 11 }}>
                        Owner
                      </Text>
                    </View>
                  )}
                </View>

                {!!item.contact && (
                  <Text style={{ marginTop: 4, color: isDark ? '#9CA3AF' : '#6B7280', fontWeight: '600' }}>
                    {item.contact}
                  </Text>
                )}
              </View>
            </View>
          );
        }}
      />
    );
  };

  if (!group) {
    return (
      <View style={[styles.center, { backgroundColor: isDark ? '#030712' : '#FFFFFF' }]}>
        <Text style={{ color: isDark ? '#FFFFFF' : '#111827', fontWeight: '900' }}>
          Group not found
        </Text>
        <Pressable onPress={() => navigation.goBack()} style={[styles.simpleBtn, { marginTop: 12 }]}>
          <Text style={{ color: '#FFFFFF', fontWeight: '900' }}>Go back</Text>
        </Pressable>
      </View>
    );
  }

  return (
    
    <View style={[styles.container, { backgroundColor: isDark ? '#030712' : '#F9FAFB' }]}>
      
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTopRow}>
          <Pressable onPress={() => navigation.goBack()} style={styles.headerCircleBtn}>
            <Text style={styles.headerCircleBtnText}>←</Text>
          </Pressable>

          <Pressable onPress={() => navigation.navigate('EditGroup', { id })} style={styles.headerCircleBtn}>
            <Text style={styles.headerCircleBtnText}>⋯</Text>
          </Pressable>
        </View>

        <Text style={styles.groupName}>{group.name || 'Untitled'}</Text>

        <View style={styles.membersRow}>
          <View style={styles.membersStack}>
            {members.slice(0, 4).map((m, idx) => (
              <View key={m.id || idx} style={[styles.memberBubble, { marginLeft: idx === 0 ? 0 : -10 }]}>
                <Text style={styles.memberBubbleText}>
                  {(m.name || '?').charAt(0).toUpperCase()}
                </Text>
              </View>
            ))}
          </View>
          <Text style={styles.membersCount}>{members.length} members</Text>
        </View>

        <View style={styles.summaryRow}>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>Total spent</Text>
            <Text style={styles.summaryValue}>
              {group.currency || 'USD'} {totalSpent.toFixed(2)}
            </Text>
          </View>

          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>Your balance</Text>
            <Text
              style={[
                styles.summaryValue,
                yourBalance < 0 ? { color: '#FCA5A5' } : { color: '#BBF7D0' },
              ]}
            >
              {yourBalance > 0 ? '+' : ''}
              {group.currency || 'USD'} {Math.abs(yourBalance).toFixed(2)}
            </Text>
          </View>
        </View>
      </View>
      
      {renderTabBar()}

      {/* Content */}
      <View style={styles.content}>
        {activeTab === 'expenses' && renderExpenses()}
        {activeTab === 'balances' && renderBalances()}
        {activeTab === 'members' && renderMembers()}
      </View>
        <SafeAreaView>
      {/* Floating Button */}
      {activeTab === 'expenses' && (
        <Pressable
          onPress={() => navigation.navigate('AddExpense', { groupId: id })}
          style={styles.fab}
        >
          <Text style={styles.fabText}>＋</Text>
        </Pressable>
      )}
      </SafeAreaView>
    </View>
  );
};

export default GroupDetailScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },

  simpleBtn: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#14B8A6',
    borderRadius: 14,
  },

  header: {
    paddingTop: 56,
    paddingHorizontal: 20,
    paddingBottom: 20,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    backgroundColor: '#2B7FFF'
  },

  headerTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 14,
  },

  headerCircleBtn: {
    width: 42,
    height: 42,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  headerCircleBtnText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '900',
  },

  groupName: {
    fontSize: 22,
    fontWeight: '900',
    color: '#FFFFFF',
    marginBottom: 10,
  },

  membersRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 14,
  },

  membersStack: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  memberBubble: {
    width: 30,
    height: 30,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  memberBubbleText: {
    color: '#FFFFFF',
    fontWeight: '900',
    fontSize: 12,
  },

  membersCount: {
    color: 'rgba(255,255,255,0.85)',
    fontWeight: '700',
    fontSize: 13,
  },

  summaryRow: {
    flexDirection: 'row',
    gap: 12,
  },

  summaryCard: {
    flex: 1,
    padding: 14,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
  },

  summaryLabel: {
    color: 'rgba(255,255,255,0.75)',
    fontWeight: '700',
    fontSize: 12,
    marginBottom: 6,
  },

  summaryValue: {
    color: '#FFFFFF',
    fontWeight: '900',
    fontSize: 18,
  },

  tabBarWrap: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },

  tabBar: {
    flexDirection: 'row',
    borderRadius: 14,
    padding: 4,
  },

  tab: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },

  tabText: {
    fontSize: 13,
    fontWeight: '900',
  },

  content: {
    flex: 1,
  },

  list: {
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 120,
    gap: 12,
  },

  memberCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 18,
    borderWidth: 1,
  },

  memberAvatar: {
    width: 48,
    height: 48,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },

  memberAvatarText: {
    color: '#FFFFFF',
    fontWeight: '900',
    fontSize: 16,
  },

  memberTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },

  ownerBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },

  fab: {
    position: 'absolute',
    right: 20,
    bottom: 28,
    width: 64,
    height: 64,
    borderRadius: 999,
    backgroundColor: '#14B8A6',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },

  fabText: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: '900',
    marginTop: -2,
  },
});
