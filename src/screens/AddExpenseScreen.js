import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  TextInput,
  ScrollView,
  Alert,
  Image,
  useColorScheme,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useApp } from '../context/AppContext';
import { SafeAreaView } from 'react-native-safe-area-context';

const categories = [
  {
    id: 'food',
    label: 'Food',
    icon: require('../../assets/elements/food.png'),
    gradient: ['#F97316', '#EF4444'],
  },
  {
    id: 'hotel',
    label: 'Hotel',
    icon: require('../../assets/elements/hotel.png'),
    gradient: ['#3B82F6', '#6366F1'],
  },
  {
    id: 'transport',
    label: 'Transport',
    icon: require('../../assets/elements/car.png'),
    gradient: ['#22C55E', '#14B8A6'],
  },
  {
    id: 'fun',
    label: 'Fun',
    icon: require('../../assets/elements/shopping-bag.png'),
    gradient: ['#A855F7', '#EC4899'],
  },
];

const splitMethods = [
  { id: 'equal', label: 'Equal split', description: 'Split equally among all members' },
  { id: 'custom', label: 'Custom split', description: 'Set custom amounts or percentages' },
  { id: 'shares', label: 'By shares', description: 'Split by units or shares' },
];

const AddExpenseScreen = ({ navigation, route }) => {
  const { groupId } = route.params || {};
  const { groups, addExpense } = useApp();

  const scheme = useColorScheme();
  const isDark = scheme === 'dark';

  const group = useMemo(() => {
    return groups.find((g) => g.id === groupId);
  }, [groups, groupId]);

  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('food');
  const [selectedSplit, setSelectedSplit] = useState('equal');

  const currency = group?.currency || 'USD';

  const validate = () => {
    const t = title.trim();
    const a = Number(amount);

    if (!groupId) return 'Group id is missing';
    if (!t) return 'Expense title is required';
    if (!amount || Number.isNaN(a) || a <= 0) return 'Enter a valid amount';

    return null;
  };

  const handleSave = () => {
    const error = validate();
    if (error) {
      Alert.alert('Error', error);
      return;
    }

    addExpense({
      groupId,
      title: title.trim(),
      amount: Number(amount),
      category: selectedCategory,
      splitType: selectedSplit,
      paidBy: 'You', // позже можно сделать picker
      date: new Date().toISOString(),
    });

    navigation.goBack();
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: isDark ? '#030712' : '#FFFFFF' }]}>
      {/* Header */}
      <View
        style={[
          styles.header,
          { borderBottomColor: isDark ? '#1F2937' : '#E5E7EB' },
        ]}
      >
        <View style={styles.headerRow}>
          <Pressable
            onPress={() => navigation.goBack()}
            style={[
              styles.backBtn,
              { backgroundColor: isDark ? '#111827' : '#F3F4F6' },
            ]}
          >
            <Text style={[styles.backText, { color: isDark ? '#FFFFFF' : '#111827' }]}>
              ←
            </Text>
          </Pressable>

          <Text style={[styles.headerTitle, { color: isDark ? '#FFFFFF' : '#111827' }]}>
            Add Expense
          </Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        {/* Title */}
        <View style={styles.block}>
          <Text style={[styles.label, { color: isDark ? '#FFFFFF' : '#111827' }]}>
            Expense title
          </Text>
          <TextInput
            value={title}
            onChangeText={setTitle}
            placeholder="e.g., Dinner at restaurant"
            placeholderTextColor={isDark ? '#6B7280' : '#9CA3AF'}
            style={[
              styles.input,
              {
                backgroundColor: isDark ? '#111827' : '#F9FAFB',
                borderColor: isDark ? '#1F2937' : '#E5E7EB',
                color: isDark ? '#FFFFFF' : '#111827',
              },
            ]}
          />
        </View>

        {/* Amount */}
        <View style={styles.block}>
          <Text style={[styles.label, { color: isDark ? '#FFFFFF' : '#111827' }]}>
            Amount
          </Text>

          <View style={styles.amountWrap}>
            <Text style={[styles.currencySign, { color: isDark ? '#9CA3AF' : '#6B7280' }]}>
              {currency === 'USD' ? '$' : currency + ' '}
            </Text>

            <TextInput
              value={amount}
              onChangeText={setAmount}
              placeholder="0.00"
              keyboardType="decimal-pad"
              placeholderTextColor={isDark ? '#6B7280' : '#9CA3AF'}
              style={[
                styles.amountInput,
                {
                  marginLeft: 10,
                  backgroundColor: isDark ? '#111827' : '#F9FAFB',
                  borderColor: isDark ? '#1F2937' : '#E5E7EB',
                  color: isDark ? '#FFFFFF' : '#111827',
                },
              ]}
            />
          </View>
        </View>

        {/* Category */}
        <View style={styles.block}>
          <Text style={[styles.label, { color: isDark ? '#FFFFFF' : '#111827' }]}>
            Category
          </Text>

          <View style={styles.iconGrid}>
            {categories.map((cat) => {
              const isSelected = selectedCategory === cat.id;

              return (
                <Pressable
                  key={cat.id}
                  onPress={() => setSelectedCategory(cat.id)}
                  style={styles.iconCell}
                >
                  {isSelected ? (
                    <View colors={cat.gradient} style={styles.iconSelected}>
                      <Image source={cat.icon} style={styles.iconImgSelected} />
                      <Text style={styles.iconLabelSelected}>{cat.label}</Text>
                    </View>
                  ) : (
                    <View
                      style={[
                        styles.iconUnselected,
                        { backgroundColor: isDark ? '#111827' : '#F3F4F6' },
                      ]}
                    >
                      <Image
                        source={cat.icon}
                        style={[
                          styles.iconImg,
                          { tintColor: isDark ? '#9CA3AF' : '#6B7280' },
                        ]}
                      />
                      <Text style={[styles.iconLabel, { color: isDark ? '#9CA3AF' : '#6B7280' }]}>
                        {cat.label}
                      </Text>
                    </View>
                  )}
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Split Method */}
        <View style={styles.block}>
          <Text style={[styles.label, { color: isDark ? '#FFFFFF' : '#111827' }]}>
            Split method
          </Text>

          <View style={{ gap: 10 }}>
            {splitMethods.map((m) => {
              const selected = selectedSplit === m.id;

              return (
                <Pressable
                  key={m.id}
                  onPress={() => setSelectedSplit(m.id)}
                  style={[
                    styles.splitCard,
                    {
                      backgroundColor: selected
                        ? isDark
                          ? 'rgba(20,184,166,0.12)'
                          : '#ECFDF5'
                        : isDark
                        ? '#111827'
                        : '#F9FAFB',
                      borderColor: selected ? '#14B8A6' : 'transparent',
                    },
                  ]}
                >
                  <View style={{ flex: 1 }}>
                    <Text
                      style={[
                        styles.splitTitle,
                        { color: selected ? '#14B8A6' : isDark ? '#FFFFFF' : '#111827' },
                      ]}
                    >
                      {m.label}
                    </Text>
                    <Text style={[styles.splitDesc, { color: isDark ? '#9CA3AF' : '#6B7280' }]}>
                      {m.description}
                    </Text>
                  </View>

                  {selected && (
                    <View style={styles.check}>
                      <Text style={{ color: '#FFFFFF', fontWeight: '900' }}>✓</Text>
                    </View>
                  )}
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={{ height: 120 }} />
      </ScrollView>

      {/* Bottom Buttons */}
      <View
        style={[
          styles.bottom,
          {
            borderTopColor: isDark ? '#1F2937' : '#E5E7EB',
            backgroundColor: isDark ? '#030712' : '#FFFFFF',
          },
        ]}
      >
        <View style={styles.bottomRow}>
          <Pressable
            onPress={() => navigation.goBack()}
            style={[
              styles.cancelBtn,
              { backgroundColor: isDark ? '#111827' : '#F3F4F6' },
            ]}
          >
            <Text style={{ color: isDark ? '#FFFFFF' : '#111827', fontWeight: '900' }}>
              Cancel
            </Text>
          </Pressable>

          <Pressable onPress={handleSave} style={styles.saveBtn}>
            <Text style={{ color: '#FFFFFF', fontWeight: '900' }}>
              Save Expense
            </Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
};

export default AddExpenseScreen;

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

  block: {
    marginBottom: 22,
  },

  label: {
    fontSize: 14,
    fontWeight: '800',
    marginBottom: 10,
  },

  input: {
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 14,
    fontSize: 16,
    fontWeight: '700',
  },

  amountWrap: {
    position: 'relative',
    justifyContent: 'center',
  },

  currencySign: {
    position: 'absolute',
    left: 10,
    top: 18,
    fontSize: 18,
    fontWeight: '900',
    zIndex: 1,
  },

  amountInput: {
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 42,
    paddingVertical: 14,
    fontSize: 22,
    fontWeight: '900',
  },

  iconGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },

  iconCell: {
    width: '23%',
    minWidth: 78,
  },

  iconSelected: {
    borderRadius: 18,
    paddingVertical: 14,
    paddingHorizontal: 10,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#FF6900'
  },

  iconUnselected: {
    borderRadius: 18,
    paddingVertical: 14,
    paddingHorizontal: 10,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },

  iconImgSelected: {
    width: 26,
    height: 26,
    tintColor: '#FFFFFF',
  },

  iconImg: {
    width: 26,
    height: 26,
  },

  iconLabelSelected: {
    fontSize: 11,
    fontWeight: '800',
    color: '#FFFFFF',
  },

  iconLabel: {
    fontSize: 11,
    fontWeight: '800',
  },

  splitCard: {
    width: '100%',
    padding: 14,
    borderRadius: 18,
    borderWidth: 2,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  splitTitle: {
    fontSize: 14,
    fontWeight: '900',
    marginBottom: 2,
  },

  splitDesc: {
    fontSize: 12,
    fontWeight: '600',
  },

  check: {
    width: 24,
    height: 24,
    borderRadius: 999,
    backgroundColor: '#14B8A6',
    alignItems: 'center',
    justifyContent: 'center',
  },

  bottom: {
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 24,
    borderTopWidth: 1,
  },

  bottomRow: {
    flexDirection: 'row',
    gap: 12,
  },

  cancelBtn: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },

  saveBtn: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 18,
    backgroundColor: '#14B8A6',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
