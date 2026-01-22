import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  useColorScheme,
  Alert,
  Image,
  Modal,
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

const EditGroupScreen = ({ navigation, route }) => {
  const { id } = route.params || {};
  const { groups, editGroup, deleteGroup } = useApp();

  const scheme = useColorScheme();
  const isDark = scheme === 'dark';

  const group = useMemo(() => {
    return groups.find((g) => g.id === id);
  }, [groups, id]);

  const [groupName, setGroupName] = useState('');
  const [selectedIcon, setSelectedIcon] = useState('travel');
  const [selectedCurrency, setSelectedCurrency] = useState('USD');
  const [members, setMembers] = useState(['']);
  const [notifications, setNotifications] = useState(true);
  const [hasChanges, setHasChanges] = useState(false);

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  useEffect(() => {
    if (!group) return;

    setGroupName(group.name || '');
    setSelectedIcon(group.iconId || 'travel');
    setSelectedCurrency(group.currency || 'USD');

    // members: ожидаем массив объектов [{id,name,contact}]
    if (Array.isArray(group.members) && group.members.length) {
      setMembers(group.members.map((m) => m.name || ''));
    } else {
      setMembers(['']);
    }

    setNotifications(group.notifications !== undefined ? !!group.notifications : true);
    setHasChanges(false);
  }, [group]);

  const selectedIconData = useMemo(() => {
    return groupIcons.find((x) => x.id === selectedIcon) || groupIcons[0];
  }, [selectedIcon]);

  const handleAddMember = () => {
    setMembers((prev) => [...prev, '']);
    setHasChanges(true);
  };

  const handleRemoveMember = (index) => {
    if (members.length <= 1) return;
    setMembers((prev) => prev.filter((_, i) => i !== index));
    setHasChanges(true);
  };

  const handleMemberChange = (index, value) => {
    setMembers((prev) => {
      const copy = [...prev];
      copy[index] = value;
      return copy;
    });
    setHasChanges(true);
  };

  const validate = () => {
    if (!groupName.trim()) return 'Group name is required';

    const cleanMembers = members
      .map((m) => m.trim())
      .filter((m) => m.length > 0);

    if (!cleanMembers.length) return 'Add at least one member';

    return null;
  };

  const handleSave = () => {
    if (!group) return;

    const error = validate();
    if (error) {
      Alert.alert('Error', error);
      return;
    }

    const cleanMembers = members
      .map((m) => m.trim())
      .filter((m) => m.length > 0);

    const membersList = cleanMembers.map((name) => ({
      id: `${Date.now()}_${Math.random().toString(16).slice(2)}`,
      name,
      contact: '',
    }));

    editGroup(group.id, {
      name: groupName.trim(),
      iconId: selectedIcon,
      icon: selectedIconData.icon, // если хочешь хранить require в группе
      currency: selectedCurrency,
      members: membersList,
      notifications,
    });

    setHasChanges(false);
    navigation.goBack();
  };

  const handleArchive = () => {
    if (!group) return;
    editGroup(group.id, { archived: true });
    navigation.goBack();
  };

  const handleDelete = () => {
    if (!group) return;
    deleteGroup(group.id);
    setShowDeleteConfirm(false);
    navigation.navigate('Home', { screen: 'HomeTab' })
  };

  if (!group) {
    return (
      <View style={[styles.center, { backgroundColor: isDark ? '#030712' : '#FFFFFF' }]}>
        <Text style={{ color: isDark ? '#FFFFFF' : '#111827', fontWeight: '800' }}>
          Group not found
        </Text>
        <Pressable onPress={() => navigation.goBack()} style={[styles.simpleBtn, { marginTop: 12 }]}>
          <Text style={{ color: '#FFFFFF', fontWeight: '900' }}>Go back</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <SafeAreaView
          style={styles.container}
        >
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: isDark ? '#1F2937' : '#E5E7EB' }]}>
        <View style={styles.headerRow}>
          <Pressable
            onPress={() => navigation.goBack()}
            style={[styles.backBtn, { backgroundColor: isDark ? '#111827' : '#F3F4F6' }]}
          >
            <Text style={[styles.backText, { color: isDark ? '#FFFFFF' : '#111827' }]}>←</Text>
          </Pressable>

          <View style={{ flex: 1 }}>
            <Text style={[styles.headerTitle, { color: isDark ? '#FFFFFF' : '#111827' }]}>
              Edit Group
            </Text>
            {hasChanges ? (
              <Text style={styles.unsaved}>Unsaved changes</Text>
            ) : null}
          </View>

          <Pressable
            onPress={handleSave}
            disabled={!hasChanges}
            style={[
              styles.saveBtn,
              {
                backgroundColor: hasChanges
                  ? '#14B8A6'
                  : isDark
                  ? '#111827'
                  : '#F3F4F6',
              },
            ]}
          >
            <Text
              style={[
                styles.saveBtnText,
                { color: hasChanges ? '#FFFFFF' : isDark ? '#6B7280' : '#9CA3AF' },
              ]}
            >
              Save
            </Text>
          </Pressable>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        {/* Group Name */}
        <View style={styles.block}>
          <Text style={[styles.label, { color: isDark ? '#FFFFFF' : '#111827' }]}>
            Group name
          </Text>
          <TextInput
            value={groupName}
            onChangeText={(v) => {
              setGroupName(v);
              setHasChanges(true);
            }}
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
                  onPress={() => {
                    setSelectedIcon(item.id);
                    setHasChanges(true);
                  }}
                  style={styles.iconCell}
                >
                  {isSelected ? (
                    <View style={styles.iconSelected}>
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
                  onPress={() => {
                    setSelectedCurrency(cur);
                    setHasChanges(true);
                  }}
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

        {/* Members */}
        <View style={styles.block}>
          <Text style={[styles.label, { color: isDark ? '#FFFFFF' : '#111827' }]}>
            Group members ({members.length})
          </Text>

          <View style={{ gap: 10 }}>
            {members.map((member, index) => (
              <View key={index} style={styles.memberRow}>
                <View style={styles.memberInputWrap}>
                  <View style={styles.memberAvatar}>
                    <Text style={styles.memberAvatarText}>
                      {(member || '?').charAt(0).toUpperCase()}
                    </Text>
                  </View>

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
                </View>

                {members.length > 1 ? (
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
                ) : null}
              </View>
            ))}

            <Pressable onPress={handleAddMember} style={styles.addMemberBtn}>
              <Text style={[styles.addMemberText, { color: isDark ? '#9CA3AF' : '#6B7280' }]}>
                ＋ Add member
              </Text>
            </Pressable>
          </View>
        </View>

        {/* Settings */}
        <View style={[styles.block, styles.topBorder(isDark)]}>
          <Text style={[styles.label, { color: isDark ? '#FFFFFF' : '#111827' }]}>
            Settings
          </Text>

          <Pressable
            onPress={() => {
              setNotifications((p) => !p);
              setHasChanges(true);
            }}
            style={[
              styles.settingRow,
              { backgroundColor: isDark ? '#111827' : '#F9FAFB', borderColor: isDark ? '#1F2937' : '#E5E7EB' },
            ]}
          >
            <View style={{ flex: 1 }}>
              <Text style={{ color: isDark ? '#FFFFFF' : '#111827', fontWeight: '800' }}>
                Notifications
              </Text>
              <Text style={{ color: isDark ? '#9CA3AF' : '#6B7280', marginTop: 4, fontWeight: '600', fontSize: 12 }}>
                Get updates about new expenses
              </Text>
            </View>

            <View
              style={[
                styles.toggle,
                { backgroundColor: notifications ? '#14B8A6' : isDark ? '#374151' : '#D1D5DB' },
              ]}
            >
              <View style={[styles.toggleDot, { left: notifications ? 22 : 2 }]} />
            </View>
          </Pressable>
        </View>

        {/* Danger Zone */}
        <View style={[styles.block, styles.topBorder(isDark)]}>
          <Text style={[styles.dangerLabel, { color: '#EF4444' }]}>
            Danger Zone
          </Text>

          <Pressable
            onPress={handleArchive}
            style={[
              styles.dangerRow,
              { backgroundColor: isDark ? '#1F160A' : '#FFF7ED', borderColor: isDark ? '#3B2A13' : '#FED7AA' },
            ]}
          >
            <View style={{ flex: 1 }}>
              <Text style={{ fontWeight: '900', color: isDark ? '#FDBA74' : '#9A3412' }}>
                Archive Group
              </Text>
              <Text style={{ marginTop: 4, fontWeight: '600', fontSize: 12, color: isDark ? '#F59E0B' : '#C2410C' }}>
                Hide this group from your active list
              </Text>
            </View>
            <Text style={{ fontWeight: '900', color: isDark ? '#FDBA74' : '#9A3412' }}>›</Text>
          </Pressable>

          <Pressable
            onPress={() => setShowDeleteConfirm(true)}
            style={[
              styles.dangerRow,
              { backgroundColor: isDark ? '#2A0F12' : '#FEF2F2', borderColor: isDark ? '#4A1116' : '#FECACA' },
            ]}
          >
            <View style={{ flex: 1 }}>
              <Text style={{ fontWeight: '900', color: isDark ? '#FCA5A5' : '#991B1B' }}>
                Delete Group
              </Text>
              <Text style={{ marginTop: 4, fontWeight: '600', fontSize: 12, color: isDark ? '#F87171' : '#B91C1C' }}>
                Permanently delete this group and all expenses
              </Text>
            </View>
            <Text style={{ fontWeight: '900', color: isDark ? '#FCA5A5' : '#991B1B' }}>›</Text>
          </Pressable>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Delete confirm modal */}
      <Modal transparent visible={showDeleteConfirm} animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard, { backgroundColor: isDark ? '#111827' : '#FFFFFF' }]}>
            <Text style={{ fontSize: 18, fontWeight: '900', color: isDark ? '#FFFFFF' : '#111827' }}>
              Delete Group?
            </Text>
            <Text style={{ marginTop: 10, fontWeight: '600', color: isDark ? '#9CA3AF' : '#6B7280', lineHeight: 20 }}>
              This action cannot be undone. All expenses and data will be permanently deleted.
            </Text>

            <View style={styles.modalActions}>
              <Pressable
                onPress={() => setShowDeleteConfirm(false)}
                style={[styles.modalBtn, { backgroundColor: isDark ? '#1F2937' : '#F3F4F6' }]}
              >
                <Text style={{ fontWeight: '900', color: isDark ? '#FFFFFF' : '#111827' }}>
                  Cancel
                </Text>
              </Pressable>

              <Pressable
                onPress={handleDelete}
                style={[styles.modalBtn, { backgroundColor: '#EF4444' }]}
              >
                <Text style={{ fontWeight: '900', color: '#FFFFFF' }}>
                  Delete
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

export default EditGroupScreen;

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

  unsaved: {
    marginTop: 4,
    fontSize: 12,
    fontWeight: '800',
    color: '#FB923C',
  },

  saveBtn: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },

  saveBtnText: {
    fontSize: 14,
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

  dangerLabel: {
    fontSize: 14,
    fontWeight: '900',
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
    backgroundColor: '#00BBA7'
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

  memberInputWrap: {
    flex: 1,
    justifyContent: 'center',
  },

  memberAvatar: {
    position: 'absolute',
    left: 10,
    zIndex: 2,
    width: 28,
    height: 28,
    borderRadius: 999,
    backgroundColor: '#14B8A6',
    alignItems: 'center',
    justifyContent: 'center',
  },

  memberAvatarText: {
    color: '#FFFFFF',
    fontWeight: '900',
    fontSize: 12,
  },

  memberInput: {
    borderWidth: 1,
    borderRadius: 14,
    paddingLeft: 44,
    paddingRight: 14,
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

  settingRow: {
    flexDirection: 'row',
    gap: 12,
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
    alignItems: 'center',
  },

  toggle: {
    width: 44,
    height: 26,
    borderRadius: 999,
    position: 'relative',
  },

  toggleDot: {
    position: 'absolute',
    top: 3,
    width: 20,
    height: 20,
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
  },

  dangerRow: {
    flexDirection: 'row',
    gap: 12,
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
    alignItems: 'center',
    marginTop: 10,
  },

  topBorder: (isDark) => ({
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: isDark ? '#1F2937' : '#E5E7EB',
  }),

  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },

  modalCard: {
    width: '100%',
    maxWidth: 360,
    borderRadius: 22,
    padding: 18,
  },

  modalActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 18,
  },

  modalBtn: {
    flex: 1,
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
