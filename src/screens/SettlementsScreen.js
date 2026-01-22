import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  useColorScheme,
  Dimensions,
  Pressable,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { LineChart } from 'react-native-chart-kit';
import BalanceRow from '../components/BalanceRow';
import { useApp } from '../context/AppContext';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');

const monthLabel = (m) => {
  const map = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return map[m] || '';
};

const formatMoney = (n) => {
  const v = Number(n);
  if (!Number.isFinite(v)) return '0.00';
  return v.toFixed(2);
};

const safeNum = (v) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};

const SettlementsScreen = ({ navigation }) => {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';

  const { groups, expenses, settlements } = useApp();
  console.log('groups', groups);
  console.log('expenses', expenses);
  console.log('settlements', settlements);
  console.log('suggestions', computed?.suggestions);


  // ---------- 1) Chart data (all expenses across all groups, last 6 months) ----------
  const chart = useMemo(() => {
    const now = new Date();
    const months = [];

    for (let i = 5; i >= 0; i -= 1) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      months.push({
        y: d.getFullYear(),
        m: d.getMonth(),
        key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`,
        label: monthLabel(d.getMonth()),
        amount: 0,
      });
    }

    const indexByKey = {};
    months.forEach((x, idx) => {
      indexByKey[x.key] = idx;
    });

    (expenses || []).forEach((e) => {
      const iso = e?.createdAt || e?.date;
      if (!iso) return;

      const d = new Date(iso);
      if (Number.isNaN(d.getTime())) return;

      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const idx = indexByKey[key];
      if (idx === undefined) return;

      months[idx].amount += safeNum(e?.amount);
    });

    return {
      labels: months.map((x) => x.label),
      values: months.map((x) => Math.round(x.amount)),
    };
  }, [expenses]);

  // ---------- 2) Build suggestions PER GROUP ----------
  const computed = useMemo(() => {
  const allGroups = Array.isArray(groups) ? groups : [];
  const allExpenses = Array.isArray(expenses) ? expenses : [];
  const allSettlements = Array.isArray(settlements) ? settlements : [];

  const normalizeMembers = (members) => {
    if (!Array.isArray(members)) return [];
    if (!members.length) return [];

    // Если это строки: ['Alex', 'Maria']
    if (typeof members[0] === 'string') {
      return members
        .map((name) => String(name || '').trim())
        .filter(Boolean)
        .map((name, idx) => ({
          id: `m_${idx}_${name.toLowerCase()}`, // стабильный id
          name,
        }));
    }

    // Если это объекты: [{id,name}]
    return members
      .map((m, idx) => ({
        id: m?.id || `m_${idx}_${String(m?.name || '').toLowerCase()}`,
        name: String(m?.name || '').trim(),
      }))
      .filter((m) => m.name.length > 0);
  };

  const findMemberIdByName = (members, name) => {
    const n = String(name || '').trim().toLowerCase();
    const m = (members || []).find((x) => String(x?.name || '').toLowerCase() === n);
    return m?.id || '';
  };

  const allSuggestions = [];
  let youOwedTotal = 0;
  let youOweTotal = 0;

  allGroups.forEach((g) => {
    const groupId = g?.id;
    if (!groupId) return;

    const members = normalizeMembers(g?.members);
    if (!members.length) return;

    const groupExpenses = allExpenses.filter((e) => e?.groupId === groupId);
    const groupSettlements = allSettlements.filter((s) => s?.groupId === groupId);

    // balanceById: +receive, -pay
    const balanceById = {};
    members.forEach((m) => {
      balanceById[m.id] = 0;
    });

    // Apply expenses
    groupExpenses.forEach((e) => {
      const amount = safeNum(e?.amount);
      if (amount <= 0) return;

      const payerId = e?.paidById || findMemberIdByName(members, e?.paidByName);
      if (!payerId) return;

      balanceById[payerId] += amount;

      const split = e?.split || { type: 'equal', shares: [] };
      const type = split?.type || 'equal';

      if (type === 'equal') {
        const share = amount / (members.length || 1);
        members.forEach((m) => {
          balanceById[m.id] -= share;
        });
      }

      // Add other splitting types (custom, shares, etc.) as needed
    });

    // Apply settlements
    groupSettlements.forEach((s) => {
      const amount = safeNum(s?.amount);
      if (amount <= 0) return;

      const payerId = s?.payerId;
      const receiverId = s?.receiverId;
      if (!payerId || !receiverId) return;

      balanceById[payerId] -= amount;
      balanceById[receiverId] += amount;
    });

    // Update totals for "You"
    const you = members.find((m) => (m?.name || '').toLowerCase() === 'you');
    if (you?.id) {
      const b = safeNum(balanceById[you.id]);
      if (b > 0) youOwedTotal += b;
      if (b < 0) youOweTotal += Math.abs(b);
    }

    // Build suggestions
    const ids = Object.keys(balanceById).filter((id) => Math.abs(balanceById[id]) > 0.01);

    const receivers = ids
      .filter((id) => balanceById[id] > 0.01)
      .map((id) => ({ id, amount: balanceById[id] }))
      .sort((a, b) => b.amount - a.amount);

    const payers = ids
      .filter((id) => balanceById[id] < -0.01)
      .map((id) => ({ id, amount: Math.abs(balanceById[id]) }))
      .sort((a, b) => b.amount - a.amount);

    let i = 0;
    let j = 0;

    while (i < payers.length && j < receivers.length) {
      const payer = payers[i];
      const receiver = receivers[j];

      const x = Math.min(payer.amount, receiver.amount);

      if (x > 0.01) {
        const payerName = members.find((m) => m.id === payer.id)?.name || 'Someone';
        const receiverName = members.find((m) => m.id === receiver.id)?.name || 'Someone';

        allSuggestions.push({
          groupId,
          payerId: payer.id,
          receiverId: receiver.id,
          payerName,
          receiverName,
          amount: Number(x.toFixed(2)),
          groupName: g?.name || '',
        });
      }

      payer.amount -= x;
      receiver.amount -= x;

      if (payer.amount <= 0.01) i += 1;
      if (receiver.amount <= 0.01) j += 1;
    }
  });

  const net = youOwedTotal - youOweTotal;

  return {
    suggestions: allSuggestions,
    totalOwed: youOwedTotal,
    totalOwe: youOweTotal,
    net,
  };
}, [groups, expenses, settlements]);



  const totalSpentAll = useMemo(() => {
    return (expenses || []).reduce((sum, e) => sum + safeNum(e?.amount), 0);
  }, [expenses]);

  const bg = isDark ? '#030712' : '#F9FAFB';
  const cardBg = isDark ? '#111827' : '#FFFFFF';
  const border = isDark ? '#1F2937' : '#E5E7EB';
  const text = isDark ? '#FFFFFF' : '#111827';
  const muted = isDark ? '#9CA3AF' : '#6B7280';
  console.log(computed)

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: bg }]}>
      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Header */}
        <View style={[styles.header, { backgroundColor: cardBg, borderBottomColor: border }]}>
          <Text style={[styles.title, { color: text }]}>Settlements</Text>

          {/* Overview */}
          <View style={styles.overviewRow}>
            <View style={[styles.overviewCard, { backgroundColor: '#22C55E' }]}>
              <Text style={styles.overviewLabel}>You&apos;re owed</Text>
              <Text style={styles.overviewValue}>${formatMoney(computed.totalOwed)}</Text>
            </View>

            <View style={[styles.overviewCard, { backgroundColor: '#EC4899' }]}>
              <Text style={styles.overviewLabel}>You owe</Text>
              <Text style={styles.overviewValue}>${formatMoney(computed.totalOwe)}</Text>
            </View>
          </View>

          {/* Net */}
          <View style={[styles.netCard, { backgroundColor: isDark ? '#0B1220' : '#F3F4F6' }]}>
            <Text style={[styles.netLabel, { color: muted }]}>Net balance</Text>
            <Text
              style={[
                styles.netValue,
                { color: computed.net >= 0 ? (isDark ? '#22C55E' : '#16A34A') : (isDark ? '#F87171' : '#DC2626') },
              ]}
            >
              {computed.net >= 0 ? '+' : '-'}${formatMoney(Math.abs(computed.net))}
            </Text>

            <Text style={[styles.netHint, { color: muted }]}>
              Total spent across all groups: ${formatMoney(totalSpentAll)}
            </Text>
          </View>
        </View>

        {/* Chart */}
        <View style={[styles.section, { backgroundColor: cardBg, borderColor: border }]}>
          <Text style={[styles.sectionTitle, { color: text }]}>Spending over time</Text>

          <LineChart
            data={{
              labels: chart.labels,
              datasets: [{ data: chart.values.length ? chart.values : [0, 0, 0, 0, 0, 0] }],
            }}
            width={width - 40}
            height={220}
            yAxisLabel="$"
            yAxisInterval={1}
            chartConfig={{
              backgroundGradientFrom: cardBg,
              backgroundGradientTo: cardBg,
              decimalPlaces: 0,
              color: (opacity = 1) => `rgba(20,184,166,${opacity})`,
              labelColor: (opacity = 1) => (isDark ? `rgba(156,163,175,${opacity})` : `rgba(107,114,128,${opacity})`),
              propsForDots: {
                r: '4',
                strokeWidth: '2',
                stroke: isDark ? '#111827' : '#FFFFFF',
              },
              propsForBackgroundLines: {
                stroke: isDark ? '#1F2937' : '#E5E7EB',
              },
            }}
            bezier
            style={styles.chart}
          />
        </View>

        {/* Suggestions */}
        <View style={[styles.section, { backgroundColor: cardBg, borderColor: border }]}>
          <Text style={[styles.sectionTitle, { color: text }]}>Settlement suggestions</Text>

          {computed.suggestions.length === 0 ? (
            <View style={[styles.empty, { borderColor: border }]}>
              <Text style={[styles.emptyTitle, { color: text }]}>No suggestions yet</Text>
              <Text style={[styles.emptyText, { color: muted }]}>
                Add expenses or settlements in your groups and suggestions will appear here.
              </Text>
            </View>
          ) : (
            <View style={{ gap: 10 }}>
              {computed.suggestions.slice(0, 10).map((b, idx) => (
                <BalanceRow
                  key={`${b.groupId}_${b.payerId}_${b.receiverId}_${idx}`}
                  balance={{
                    name: b.payerName,
                    owes: b.receiverName,
                    amount: b.amount,
                    group: b.groupName,
                  }}
                  onSettle={() =>
                    navigation.navigate('SettlementFlow', {
                      groupId: b.groupId,
                      payerId: b.payerId,
                      receiverId: b.receiverId,
                      payerName: b.payerName,
                      receiverName: b.receiverName,
                      amount: b.amount,
                    })
                  }
                />
              ))}
            </View>
          )}
        </View>

        <View style={{ height: 24 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

export default SettlementsScreen;

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { padding: 20, paddingBottom: 28 },

  header: {
    padding: 16,
    borderBottomWidth: 1,
    borderRadius: 22,
    marginBottom: 12,
  },

  title: {
    fontSize: 28,
    fontWeight: '900',
    marginBottom: 14,
  },

  overviewRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },

  overviewCard: {
    flex: 1,
    borderRadius: 18,
    padding: 14,
  },

  overviewLabel: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 12,
    fontWeight: '800',
    marginBottom: 6,
  },

  overviewValue: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '900',
  },

  netCard: {
    borderRadius: 18,
    padding: 14,
  },

  netLabel: {
    fontSize: 12,
    fontWeight: '800',
    marginBottom: 6,
  },

  netValue: {
    fontSize: 22,
    fontWeight: '900',
  },

  netHint: {
    marginTop: 6,
    fontSize: 11,
    fontWeight: '700',
    opacity: 0.9,
  },

  section: {
    padding: 16,
    borderRadius: 22,
    borderWidth: 1,
    marginBottom: 12,
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: '900',
    marginBottom: 12,
  },

  chart: {
    borderRadius: 16,
    marginLeft: -6,
  },

  empty: {
    borderWidth: 1,
    borderRadius: 18,
    padding: 14,
  },

  emptyTitle: {
    fontSize: 14,
    fontWeight: '900',
    marginBottom: 6,
  },

  emptyText: {
    fontSize: 12,
    fontWeight: '700',
    lineHeight: 16,
  },
});
