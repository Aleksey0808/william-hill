import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  useColorScheme,
  Modal,
  Alert,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useApp } from '../context/AppContext';
import { SafeAreaView } from 'react-native-safe-area-context';

const paymentMethods = [
  { id: 'cash', label: 'Cash' },
  { id: 'bank', label: 'Bank transfer' },
  { id: 'paypal', label: 'PayPal' },
  { id: 'other', label: 'Other' },
];

const formatMoney = (n) => {
  const v = Number(n);
  if (!Number.isFinite(v)) return '0.00';
  return v.toFixed(2);
};

const findMemberIdByName = (members, name) => {
  const n = (name || '').trim().toLowerCase();
  if (!n) return null;

  const m = (members || []).find((x) => (x?.name || '').trim().toLowerCase() === n);
  return m?.id || null;
};

const SettlementFlowScreen = ({ navigation, route }) => {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';

  const { groups, addSettlement } = useApp();

  // params от SettlementsScreen:
  // payerName, receiverName, amount
  const params = route?.params || {};
  const payerName = params?.payerName || 'You';
  const receiverName = params?.receiverName || 'Member';
  const amount = Number(params?.amount) || 0;

  const [notes, setNotes] = useState('');
  const [selectedMethod, setSelectedMethod] = useState('cash');
  const [showSuccess, setShowSuccess] = useState(false);

  // ✅ Находим подходящую группу, где есть оба участника по именам
  const resolved = useMemo(() => {
    const allGroups = Array.isArray(groups) ? groups : [];

    for (let i = 0; i < allGroups.length; i += 1) {
      const g = allGroups[i];
      const members = Array.isArray(g?.members) ? g.members : [];

      const payerId = findMemberIdByName(members, payerName);
      const receiverId = findMemberIdByName(members, receiverName);

      if (payerId && receiverId) {
        return {
          groupId: g.id,
          groupName: g.name || '',
          payerId,
          receiverId,
        };
      }
    }

    return {
      groupId: '',
      groupName: '',
      payerId: '',
      receiverId: '',
    };
  }, [groups, payerName, receiverName]);

  const handleSettle = () => {
    if (!amount || amount <= 0) {
      Alert.alert('Error', 'Invalid amount');
      return;
    }

    if (!resolved.groupId || !resolved.payerId || !resolved.receiverId) {
      Alert.alert(
        'Cannot settle',
        'I could not find a group where both members exist. Make sure these people are in the same group.'
      );
      return;
    }

    addSettlement({
      groupId: resolved.groupId,
      payerId: resolved.payerId,
      receiverId: resolved.receiverId,
      amount,
      notes: notes.trim(),
      method: selectedMethod,
      date: new Date().toISOString().slice(0, 10),
    });

    setShowSuccess(true);

    setTimeout(() => {
      setShowSuccess(false);
      navigation.goBack();
    }, 1600);
  };

  const bg = isDark ? '#030712' : '#FFFFFF';
  const text = isDark ? '#FFFFFF' : '#111827';
  const muted = isDark ? '#9CA3AF' : '#6B7280';
  const card = isDark ? '#111827' : '#F9FAFB';
  const border = isDark ? '#1F2937' : '#E5E7EB';

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: bg }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <SafeAreaView style={{flex: 1}}>
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: border }]}>
        <View style={styles.headerRow}>
          <Pressable
            onPress={() => navigation.goBack()}
            style={[
              styles.backBtn,
              { backgroundColor: isDark ? '#111827' : '#F3F4F6' },
            ]}
          >
            <Text style={[styles.backText, { color: text }]}>←</Text>
          </Pressable>

          <Text style={[styles.headerTitle, { color: text }]}>Settle Payment</Text>
        </View>
      </View>
            
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        {/* Details */}
        <LinearGradient colors={['#14B8A6', '#3B82F6']} style={styles.topCard}>
          <Text style={styles.topMuted}>You&apos;re settling</Text>

          <Text style={styles.topName}>
            {payerName} → {receiverName}
          </Text>

          <View style={styles.amountBox}>
            <Text style={styles.amountLabel}>Amount</Text>
            <Text style={styles.amountValue}>${formatMoney(amount)}</Text>
          </View>

          {!!resolved.groupName && (
            <Text style={styles.groupHint}>Group: {resolved.groupName}</Text>
          )}

          {!resolved.groupId && (
            <Text style={styles.groupWarn}>
              ⚠️ No group found with both members
            </Text>
          )}
        </LinearGradient>

        {/* Payment method */}
        <View style={styles.block}>
          <Text style={[styles.label, { color: text }]}>Payment method</Text>

          <View style={styles.methodGrid}>
            {paymentMethods.map((m) => {
              const isSelected = selectedMethod === m.id;
              return (
                <Pressable
                  key={m.id}
                  onPress={() => setSelectedMethod(m.id)}
                  style={[
                    styles.methodBtn,
                    {
                      backgroundColor: isSelected
                        ? isDark
                          ? 'rgba(20,184,166,0.15)'
                          : '#ECFDF5'
                        : card,
                      borderColor: isSelected ? '#14B8A6' : 'transparent',
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.methodText,
                      { color: isSelected ? '#14B8A6' : muted },
                    ]}
                  >
                    {m.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Notes */}
        <View style={styles.block}>
          <Text style={[styles.label, { color: text }]}>Notes (optional)</Text>

          <TextInput
            value={notes}
            onChangeText={setNotes}
            placeholder="Add a note..."
            placeholderTextColor={muted}
            style={[
              styles.input,
              {
                backgroundColor: card,
                borderColor: border,
                color: text,
              },
            ]}
          />
        </View>

        <View style={{ height: 120 }} />
      </ScrollView>

      {/* Bottom actions */}
      <View style={[styles.bottom, { borderTopColor: border, backgroundColor: bg }]}>
        <View style={styles.actionsRow}>
          <Pressable
            onPress={() => navigation.goBack()}
            style={[
              styles.cancelBtn,
              { backgroundColor: isDark ? '#111827' : '#F3F4F6' },
            ]}
          >
            <Text style={[styles.cancelText, { color: text }]}>Cancel</Text>
          </Pressable>

          <Pressable
            onPress={handleSettle}
            style={[
              styles.primaryBtn,
              (!resolved.groupId || amount <= 0) && { opacity: 0.5 },
            ]}
          >
            <Text style={styles.primaryText}>Mark as Settled</Text>
          </Pressable>
        </View>

        <Text style={[styles.helper, { color: muted }]}>
          Settlement will be saved in context
        </Text>
      </View>

      {/* Success modal */}
      <Modal visible={showSuccess} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { backgroundColor: isDark ? '#111827' : '#FFFFFF' }]}>
            <View style={styles.successCircle}>
              <Text style={styles.successCheck}>✓</Text>
            </View>
            <Text style={[styles.modalTitle, { color: text }]}>Settled!</Text>
            <Text style={[styles.modalText, { color: muted }]}>Payment has been recorded</Text>
          </View>
        </View>
      </Modal>
      </SafeAreaView>
    </KeyboardAvoidingView>
    
  );
};

export default SettlementFlowScreen;

const styles = StyleSheet.create({
  container: { flex: 1 },

  header: {
    // paddingTop: 52,
    paddingHorizontal: 20,
    paddingBottom: 14,
    borderBottomWidth: 1,
  },

  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  backBtn: {
    width: 42,
    height: 42,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },

  backText: {
    fontSize: 18,
    fontWeight: '900',
  },

  headerTitle: {
    fontSize: 22,
    fontWeight: '900',
  },

  scroll: {
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 20,
  },

  topCard: {
    borderRadius: 26,
    padding: 18,
    marginBottom: 22,
  },

  topMuted: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 12,
    fontWeight: '800',
    marginBottom: 6,
  },

  topName: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '900',
    marginBottom: 12,
  },

  amountBox: {
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 18,
    padding: 14,
  },

  amountLabel: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 12,
    fontWeight: '800',
    marginBottom: 6,
  },

  amountValue: {
    color: '#FFFFFF',
    fontSize: 34,
    fontWeight: '900',
  },

  groupHint: {
    marginTop: 12,
    color: 'rgba(255,255,255,0.8)',
    fontSize: 12,
    fontWeight: '800',
  },

  groupWarn: {
    marginTop: 10,
    color: 'rgba(255,255,255,0.9)',
    fontSize: 12,
    fontWeight: '900',
  },

  block: { marginBottom: 18 },

  label: {
    fontSize: 14,
    fontWeight: '900',
    marginBottom: 10,
  },

  methodGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },

  methodBtn: {
    width: '48%',
    borderWidth: 2,
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },

  methodText: {
    fontSize: 13,
    fontWeight: '900',
  },

  input: {
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    fontWeight: '700',
  },

  bottom: {
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 24,
    borderTopWidth: 1,
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
  },

  actionsRow: {
    flexDirection: 'row',
    gap: 10,
  },

  cancelBtn: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },

  cancelText: {
    fontSize: 14,
    fontWeight: '900',
  },

  primaryBtn: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 18,
    backgroundColor: '#14B8A6',
    alignItems: 'center',
    justifyContent: 'center',
  },

  primaryText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '900',
  },

  helper: {
    marginTop: 10,
    fontSize: 11,
    fontWeight: '700',
    textAlign: 'center',
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },

  modalCard: {
    width: '100%',
    borderRadius: 24,
    paddingVertical: 22,
    paddingHorizontal: 18,
    alignItems: 'center',
  },

  successCircle: {
    width: 86,
    height: 86,
    borderRadius: 999,
    backgroundColor: '#22C55E',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },

  successCheck: {
    color: '#FFFFFF',
    fontSize: 44,
    fontWeight: '900',
    marginTop: -2,
  },

  modalTitle: {
    fontSize: 22,
    fontWeight: '900',
    marginBottom: 6,
  },

  modalText: {
    fontSize: 13,
    fontWeight: '700',
  },
});
