import React from 'react';
import { View, Text, StyleSheet, Image, useColorScheme } from 'react-native';

const categoryIcons = {
  food: require('../../assets/elements/food.png'),
  hotel: require('../../assets/elements/hotel.png'),
  transport: require('../../assets/elements/transport.png'),
  fun: require('../../assets/elements/shopping-bag.png'),
  other: require('../../assets/elements/other.png'),
};

const ExpenseCard = ({ expense }) => {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';

  const iconSource = categoryIcons[expense.category] || categoryIcons.other;
  const iconSourceSel = categoryIcons[expense.category];
  const cleanDate = expense.date ? expense.date.split('T')[0] : new Date().toISOString().split('T')[0];
  // console.log(cleanDate)
  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: isDark ? '#111827' : '#FFFFFF',
          borderColor: isDark ? '#1F2937' : '#E5E7EB',
        },
      ]}
    >
      <View style={styles.row}>
        <View
          style={[
            styles.iconBox,
            { backgroundColor: isDark ? '#1F2937' : '#F3F4F6' },
          ]}
        >
          <Image source={iconSource} style={styles.icon} resizeMode="contain" />
        </View>

        <View style={styles.content}>
          <View style={styles.topRow}>
            <Text style={[styles.title, { color: isDark ? '#FFFFFF' : '#111827' }]}>
              {expense.title}
            </Text>

            <Text style={[styles.amount, { color: isDark ? '#FFFFFF' : '#111827' }]}>
              ${Number(expense.amount).toFixed(2)}
            </Text>
          </View>

          <View style={styles.metaRow}>
            <Text style={[styles.metaText, { color: isDark ? '#9CA3AF' : '#6B7280' }]}>
              Paid by{' '}
              <Text style={{ color: isDark ? '#D1D5DB' : '#374151' }}>
                {expense.paidBy}
              </Text>
            </Text>

            <Text style={[styles.date, { color: isDark ? '#6B7280' : '#9CA3AF' }]}>
              {cleanDate}
            </Text>
          </View>

          <View style={styles.badgeWrap}>
            <View
              style={[
                styles.badge,
                { backgroundColor: isDark ? '#1F2937' : '#F3F4F6' },
              ]}
            >
              <Text style={[styles.badgeText, { color: isDark ? '#9CA3AF' : '#6B7280' }]}>
                {expense.splitType === 'equal' ? 'Split equally' : 'Custom split'}
              </Text>
            </View>
          </View>
        </View>
      </View>
    </View>
  );
};

export default ExpenseCard;

const styles = StyleSheet.create({
  card: {
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    // flexShrink: 0,
  },
  icon: {
    width: 24,
    height: 24,
  },
  content: {
    flex: 1,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 4,
    gap: 10,
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
    flex: 1,
  },
  amount: {
    fontSize: 15,
    fontWeight: '700',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  metaText: {
    fontSize: 12,
    flex: 1,
    marginRight: 10,
  },
  date: {
    fontSize: 12,
  },
  badgeWrap: {
    marginTop: 10,
    alignItems: 'flex-start',
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '600',
  },
});
