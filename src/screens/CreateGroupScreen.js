import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  useColorScheme,
  Alert,
  Image,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useApp } from '../context/AppContext';
import { SafeAreaView } from 'react-native-safe-area-context';

const groupIcons = [
  {
    id: 'travel',
    label: 'Travel',
    icon: require('../../assets/elements/plane.png'),
    gradient: ['#3B82F6', '#A855F7'],
  },
  {
    id: 'home',
    label: 'Home',
    icon: require('../../assets/elements/home.png'),
    gradient: ['#22C55E', '#14B8A6'],
  },
  {
    id: 'car',
    label: 'Car',
    icon: require('../../assets/elements/car.png'),
    gradient: ['#F97316', '#EC4899'],
  },
  {
    id: 'party',
    label: 'Party',
    icon: require('../../assets/elements/party.png'),
    gradient: ['#A855F7', '#EC4899'],
  },
];

const currencies = ['USD', 'EUR', 'GBP', 'JPY'];

const CreateGroupScreen = ({ navigation }) => {
  const { addGroup } = useApp();

  const scheme = useColorScheme();
  const isDark = scheme === 'dark';

  const [groupName, setGroupName] = useState('');
  const [selectedIcon, setSelectedIcon] = useState('travel');
  const [selectedCurrency, setSelectedCurrency] = useState('USD');
  const [members, setMembers] = useState(['']);

  const selectedIconData = useMemo(() => {
    return groupIcons.find((x) => x.id === selectedIcon) || groupIcons[0];
  }, [selectedIcon]);

  const handleAddMember = () => {
    setMembers((prev) => [...prev, '']);
  };

  const handleRemoveMember = (index) => {
    setMembers((prev) => prev.filter((_, i) => i !== index));
  };

  const handleMemberChange = (index, value) => {
    setMembers((prev) => {
      const copy = [...prev];
      copy[index] = value;
      return copy;
    });
  };

  const validate = () => {
    const name = groupName.trim();
    if (!name) return 'Group name is required';

    const cleanMembers = members
      .map((m) => m.trim())
      .filter((m) => m.length > 0);

    if (cleanMembers.length === 0) return 'Add at least one member';

    return null;
  };

  const handleCreate = () => {
    const error = validate();
  if (error) {
    Alert.alert('', 'Add a participant to continue');
    return;
  }

    const cleanMembers = members
      .map((m) => m.trim())
      .filter((m) => m.length > 0);

    // members -> массив объектов (лучше сразу так)
    const membersList = cleanMembers.map((name) => ({
      id: `${Date.now()}_${Math.random().toString(16).slice(2)}`,
      name,
      contact: '',
    }));

    addGroup({
      name: groupName.trim(),
      iconId: selectedIcon,
      icon: selectedIconData.icon, // если хочешь хранить require прямо в группе
      currency: selectedCurrency,
      members: membersList,
      archived: false,
      totalSpent: 0,
      yourBalance: 0,
      lastActivity: '',
    });

    navigation.goBack();
  };

  return (
    <SafeAreaView
      style={styles.container}
    >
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
            Create Group
          </Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
      >
        {/* Group Name */}
        <View style={styles.block}>
          <Text style={[styles.label, { color: isDark ? '#FFFFFF' : '#111827' }]}>
            Group name
          </Text>
          <TextInput
            value={groupName}
            onChangeText={setGroupName}
            placeholder="e.g., Barcelona Trip"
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

        {/* Group Icon */}
        <View style={styles.block}>
          <Text style={[styles.label, { color: isDark ? '#FFFFFF' : '#111827' }]}>
            Group icon
          </Text>

          <View style={styles.iconGrid}>
            {groupIcons.map((item) => {
              const isSelected = item.id === selectedIcon;

              return (
                <Pressable
                  key={item.id}
                  onPress={() => setSelectedIcon(item.id)}
                  style={styles.iconCell}
                >
                  {isSelected ? (
                    <View
         
                      style={styles.iconSelected}
                    >
                      <Image source={item.icon} style={styles.iconImgSelected} />
                      <Text style={styles.iconLabelSelected}>{item.label}</Text>
                    </View>
                  ) : (
                    <View
                      style={[
                        styles.iconUnselected,
                        { backgroundColor: isDark ? '#111827' : '#F3F4F6' },
                      ]}
                    >
                      <Image
                        source={item.icon}
                        style={[
                          styles.iconImg,
                          { tintColor: isDark ? '#9CA3AF' : '#6B7280' },
                        ]}
                      />
                      <Text style={[styles.iconLabel, { color: isDark ? '#9CA3AF' : '#6B7280' }]}>
                        {item.label}
                      </Text>
                    </View>
                  )}
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Currency */}
        <View style={styles.block}>
          <Text style={[styles.label, { color: isDark ? '#FFFFFF' : '#111827' }]}>
            Default currency
          </Text>

          <View style={styles.currencyGrid}>
            {currencies.map((cur) => {
              const isSelected = cur === selectedCurrency;

              return (
                <Pressable
                  key={cur}
                  onPress={() => setSelectedCurrency(cur)}
                  style={[
                    styles.currencyBtn,
                    {
                      backgroundColor: isSelected
                        ? '#14B8A6'
                        : isDark
                        ? '#111827'
                        : '#F3F4F6',
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.currencyText,
                      { color: isSelected ? '#FFFFFF' : isDark ? '#9CA3AF' : '#6B7280' },
                    ]}
                  >
                    {cur}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Add Members */}
        <View style={styles.block}>
          <Text style={[styles.label, { color: isDark ? '#FFFFFF' : '#111827' }]}>
            Add members
          </Text>

          <View style={{ gap: 10 }}>
            {members.map((member, index) => (
              <View key={index} style={styles.memberRow}>
                <TextInput
                  value={member}
                  onChangeText={(v) => handleMemberChange(index, v)}
                  placeholder="Name or email"
                  placeholderTextColor={isDark ? '#6B7280' : '#9CA3AF'}
                  style={[
                    styles.memberInput,
                    {
                      backgroundColor: isDark ? '#111827' : '#F9FAFB',
                      borderColor: isDark ? '#1F2937' : '#E5E7EB',
                      color: isDark ? '#FFFFFF' : '#111827',
                    },
                  ]}
                />

                {members.length > 1 && (
                  <Pressable
                    onPress={() => handleRemoveMember(index)}
                    style={[
                      styles.removeBtn,
                      { backgroundColor: isDark ? '#3F1D1D' : '#FEE2E2' },
                    ]}
                  >
                    <Text style={{ color: '#EF4444', fontWeight: '900', fontSize: 16 }}>
                      ✕
                    </Text>
                  </Pressable>
                )}
              </View>
            ))}

            <Pressable onPress={handleAddMember} style={styles.addMemberBtn}>
              <Text style={[styles.addMemberText, { color: isDark ? '#9CA3AF' : '#6B7280' }]}>
                ＋ Add member
              </Text>
            </Pressable>
          </View>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Actions */}
      <View
        style={[
          styles.bottom,
          {
            borderTopColor: isDark ? '#1F2937' : '#E5E7EB',
            backgroundColor: isDark ? '#030712' : '#FFFFFF',
          },
        ]}
      >
        <Pressable onPress={handleCreate} style={styles.createBtn}>
          <Text style={styles.createBtnText}>Create Group</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
};

export default CreateGroupScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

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
    backgroundColor: '#AD46FF'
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

  currencyGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },

  currencyBtn: {
    width: '23%',
    minWidth: 78,
    paddingVertical: 12,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },

  currencyText: {
    fontSize: 13,
    fontWeight: '900',
  },

  memberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  memberInput: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    fontWeight: '700',
  },

  removeBtn: {
    width: 46,
    height: 46,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },

  addMemberBtn: {
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#D1D5DB',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },

  addMemberText: {
    fontSize: 14,
    fontWeight: '800',
  },

  bottom: {
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 24,
    borderTopWidth: 1,
  },

  createBtn: {
    width: '100%',
    paddingVertical: 16,
    borderRadius: 18,
    backgroundColor: '#14B8A6',
    alignItems: 'center',
    justifyContent: 'center',
  },

  createBtnText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '900',
  },
});
