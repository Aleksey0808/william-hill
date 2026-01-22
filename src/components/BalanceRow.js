import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';

const BalanceRow = ({ balance, onSettle }) => {
  const isOwed = !!balance.owes;

  const badgeBg = isOwed ? styles.badgeGreenBg : styles.badgeRedBg;
  const badgeText = isOwed ? styles.badgeGreenText : styles.badgeRedText;
  const amountText = isOwed ? styles.amountGreen : styles.amountRed;

  return (
    <View style={styles.card}>
      <View style={styles.row}>
        {/* Avatar */}
        <View style={[styles.avatar, badgeBg]}>
          <Text style={[styles.avatarText, badgeText]}>
            {(balance.name || '?').charAt(0).toUpperCase()}
          </Text>
        </View>

        {/* Text */}
        <View style={styles.body}>
          <Text style={styles.line}>
            <Text style={styles.name}>{balance.name}</Text>{' '}
            <Text style={styles.gray}>{isOwed ? 'owes' : 'owe'} </Text>
            <Text style={styles.name}>
              {isOwed ? balance.owes : balance.owe}
            </Text>
          </Text>

          <Text style={[styles.amount, amountText]}>
            ${Number(balance.amount || 0).toFixed(2)}
          </Text>
        </View>

        {/* Button */}
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={onSettle}
          style={styles.settleBtn}
        >
          <Text style={styles.settleText}>Settle →</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

export default BalanceRow;

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    padding: 14,

    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2,
  },

  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  avatar: {
    width: 46,
    height: 46,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },

  avatarText: {
    fontSize: 16,
    fontWeight: '900',
  },

  badgeGreenBg: {
    backgroundColor: 'rgba(34,197,94,0.12)',
  },
  badgeGreenText: {
    color: '#16A34A',
  },

  badgeRedBg: {
    backgroundColor: 'rgba(239,68,68,0.12)',
  },
  badgeRedText: {
    color: '#EF4444',
  },

  body: {
    flex: 1,
  },

  line: {
    fontSize: 12,
    color: '#6B7280',
    lineHeight: 16,
  },

  name: {
    color: '#111827',
    fontWeight: '800',
  },

  gray: {
    color: '#6B7280',
    fontWeight: '700',
  },

  amount: {
    marginTop: 4,
    fontSize: 18,
    fontWeight: '900',
  },

  amountGreen: {
    color: '#16A34A',
  },
  amountRed: {
    color: '#EF4444',
  },

  settleBtn: {
    backgroundColor: '#14B8A6',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
  },

  settleText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '900',
  },
});
