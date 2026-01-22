import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Animated,
  Modal,
  TouchableWithoutFeedback,
  Image,
  useColorScheme,
} from 'react-native';
import { Swipeable } from 'react-native-gesture-handler';
import LinearGradient from 'react-native-linear-gradient';

// Локальные иконки
const icons = {
  chevronRight: require('../../assets/elements/chevron-right.png'),
  trash: require('../../assets/elements//trash.png'),
  pencil: require('../../assets/elements//pencil.png'),
  archive: require('../../assets/elements//archive.png'),
  dots: require('../../assets/elements//dots.png'),
};

const GroupCard = ({
  group,
  onClick,
  onDelete,
  onEdit,
  onArchive,
  index = 0,
}) => {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';

  const [showMenu, setShowMenu] = useState(false);

  const appear = useRef(new Animated.Value(0)).current; // opacity
  const translateY = useRef(new Animated.Value(12)).current;
  const scale = useRef(new Animated.Value(0.98)).current;

  const swipeRef = useRef(null);

  const gradientColors = useMemo(() => {
    // group.color раньше был Tailwind классом.
    // Тут делаем нормальные цвета: можно хранить сразу массив цветов.
    // Если у тебя group.color = ['#FF5A5F', '#FF2D55'] — то будет идеально.
    if (Array.isArray(group.color)) return group.color;
    // fallback если group.color строка — просто подставим дефолт
    return ['#3B82F6', '#8B5CF6'];
  }, [group.color]);

  useEffect(() => {
    Animated.parallel([
      Animated.timing(appear, {
        toValue: 1,
        duration: 380,
        delay: index * 50,
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration: 380,
        delay: index * 50,
        useNativeDriver: true,
      }),
      Animated.spring(scale, {
        toValue: 1,
        speed: 18,
        bounciness: 8,
        delay: index * 50,
        useNativeDriver: true,
      }),
    ]).start();
  }, [appear, translateY, scale, index]);

  const closeSwipe = () => {
    if (swipeRef.current) {
      swipeRef.current.close();
    }
  };

  const handlePressCard = () => {
    // если открыт свайп — просто закрываем
    closeSwipe();
    onClick();
  };

  const handleDelete = () => {
    setShowMenu(false);
    closeSwipe();
    if (onDelete) onDelete(group.id);
  };

  const handleEdit = () => {
    setShowMenu(false);
    closeSwipe();
    if (onEdit) onEdit(group.id);
  };

  const handleArchive = () => {
    setShowMenu(false);
    closeSwipe();
    if (onArchive) onArchive(group.id);
  };

  const renderRightActions = () => {
    return (
      <View style={styles.actionsWrap}>
        {!!onEdit && (
          <Pressable
            onPress={handleEdit}
            style={[styles.actionBtn, { backgroundColor: '#3B82F6' }]}
          >
            <Image source={icons.pencil} style={styles.actionIcon} />
          </Pressable>
        )}

        {!!onArchive && (
          <Pressable
            onPress={handleArchive}
            style={[styles.actionBtn, { backgroundColor: '#F97316' }]}
          >
            <Image source={icons.archive} style={styles.actionIcon} />
          </Pressable>
        )}

        {!!onDelete && (
          <Pressable
            onPress={handleDelete}
            style={[styles.actionBtn, { backgroundColor: '#EF4444' }]}
          >
            <Image source={icons.trash} style={styles.actionIcon} />
          </Pressable>
        )}
      </View>
    );
  };

  const balanceColor = useMemo(() => {
    if (group.yourBalance > 0) return isDark ? '#22C55E' : '#16A34A';
    if (group.yourBalance < 0) return isDark ? '#F87171' : '#DC2626';
    return isDark ? '#9CA3AF' : '#6B7280';
  }, [group.yourBalance, isDark]);

  return (
    <>
      <Animated.View
        style={[
          styles.wrapper,
          {
            opacity: appear,
            transform: [{ translateY }, { scale }],
          },
        ]}
      >
        <Swipeable
          ref={swipeRef}
          renderRightActions={renderRightActions}
          rightThreshold={80}
          friction={2}
          overshootRight={false}
          onSwipeableOpen={() => setShowMenu(false)}
        >
          <Pressable
            onPress={handlePressCard}
            style={[
              styles.card,
              {
                backgroundColor: isDark ? '#111827' : '#FFFFFF',
                borderColor: isDark ? '#1F2937' : '#E5E7EB',
              },
            ]}
          >
            {/* Menu Button */}
            <View style={styles.menuBtnWrap}>
              <Pressable
                onPress={() => setShowMenu(true)}
                hitSlop={10}
                style={[
                  styles.menuBtn,
                  {
                    backgroundColor: isDark ? '#1F2937' : '#F3F4F6',
                  },
                ]}
              >
                <Image source={icons.dots} style={styles.menuIcon} />
              </Pressable>
            </View>

            <View style={styles.row}>
              {/* Icon */}
              <LinearGradient colors={gradientColors} style={styles.groupIcon}>
                {/* если хочешь иконку группы локальную: group.icon = require(...) */}
                {group.icon ? (
                  <Image source={group.icon} style={styles.groupIconImg} />
                ) : (
                  <Text style={styles.groupIconFallback}>
                    {group.name?.charAt(0)?.toUpperCase() || 'G'}
                  </Text>
                )}
              </LinearGradient>

              {/* Content */}
              <View style={styles.content}>
                <View style={styles.headerRow}>
                  <View style={{ flex: 1 }}>
                    <Text
                      numberOfLines={1}
                      style={[
                        styles.title,
                        { color: isDark ? '#FFFFFF' : '#111827' },
                      ]}
                    >
                      {group.name}
                    </Text>

                    <View style={styles.membersRow}>
                      <View style={styles.avatars}>
                        {group.members?.slice(0, 3).map((member, idx) => (
                          <View
                            key={`${member}-${idx}`}
                            style={[
                              styles.avatar,
                              {
                                backgroundColor: isDark ? '#374151' : '#E5E7EB',
                                borderColor: isDark ? '#111827' : '#FFFFFF',
                                marginLeft: idx === 0 ? 0 : -8,
                              },
                            ]}
                          >
                            <Text
                              style={[
                                styles.avatarText,
                                { color: isDark ? '#D1D5DB' : '#374151' },
                              ]}
                            >
                              {member?.name?.charAt(0)}
                            </Text>
                          </View>
                        ))}
                      </View>

                      <Text
                        style={[
                          styles.membersText,
                          { color: isDark ? '#9CA3AF' : '#6B7280' },
                        ]}
                      >
                        {group.members?.length || 0}{' '}
                        {(group.members?.length || 0) === 1 ? 'member' : 'members'}
                      </Text>
                    </View>
                  </View>

                  <Image source={icons.chevronRight} style={styles.chevron} />
                </View>

                {/* Stats */}
                <View
                  style={[
                    styles.statsRow,
                    { borderTopColor: isDark ? '#1F2937' : '#F3F4F6' },
                  ]}
                >
                  <View>
                    <Text style={[styles.label, { color: isDark ? '#9CA3AF' : '#6B7280' }]}>
                      Total spent
                    </Text>
                    <Text style={[styles.value, { color: isDark ? '#FFFFFF' : '#111827' }]}>
                      ${Number(group.totalSpent).toFixed(2)}
                    </Text>
                  </View>

                  <View style={{ alignItems: 'flex-end' }}>
                    <Text style={[styles.label, { color: isDark ? '#9CA3AF' : '#6B7280' }]}>
                      Your balance
                    </Text>
                    <Text style={[styles.value, { color: balanceColor }]}>
                      {group.yourBalance > 0 ? '+' : ''}
                      ${Math.abs(Number(group.yourBalance)).toFixed(2)}
                    </Text>
                  </View>
                </View>

                <Text
                  style={[
                    styles.lastActivity,
                    { color: isDark ? '#6B7280' : '#9CA3AF' },
                  ]}
                >
                  {group.lastActivity}
                </Text>
              </View>
            </View>
          </Pressable>
        </Swipeable>
      </Animated.View>

      {/* Dropdown Menu (Modal) */}
      <Modal
        visible={showMenu}
        transparent
        animationType="fade"
        onRequestClose={() => setShowMenu(false)}
      >
        <TouchableWithoutFeedback onPress={() => setShowMenu(false)}>
          <View style={styles.modalOverlay}>
            <TouchableWithoutFeedback>
              <View
                style={[
                  styles.menu,
                  {
                    backgroundColor: isDark ? '#1F2937' : '#FFFFFF',
                    borderColor: isDark ? '#374151' : '#E5E7EB',
                  },
                ]}
              >
                {!!onEdit && (
                  <Pressable
                    onPress={handleEdit}
                    style={({ pressed }) => [
                      styles.menuItem,
                      pressed && { opacity: 0.7 },
                    ]}
                  >
                    <View
                      style={[
                        styles.menuItemIconWrap,
                        { backgroundColor: isDark ? 'rgba(59,130,246,0.15)' : '#DBEAFE' },
                      ]}
                    >
                      <Image source={icons.pencil} style={[styles.menuItemIcon, { tintColor: '#3B82F6' }]} />
                    </View>
                    <Text style={[styles.menuItemText, { color: isDark ? '#FFFFFF' : '#111827' }]}>
                      Edit Group
                    </Text>
                  </Pressable>
                )}

                {!!onArchive && (
                  <Pressable
                    onPress={handleArchive}
                    style={({ pressed }) => [
                      styles.menuItem,
                      styles.menuItemBorderTop,
                      pressed && { opacity: 0.7 },
                      { borderTopColor: isDark ? '#374151' : '#F3F4F6' },
                    ]}
                  >
                    <View
                      style={[
                        styles.menuItemIconWrap,
                        { backgroundColor: isDark ? 'rgba(249,115,22,0.15)' : '#FFEDD5' },
                      ]}
                    >
                      <Image source={icons.archive} style={[styles.menuItemIcon, { tintColor: '#F97316' }]} />
                    </View>
                    <Text style={[styles.menuItemText, { color: isDark ? '#FFFFFF' : '#111827' }]}>
                      Archive
                    </Text>
                  </Pressable>
                )}

                {!!onDelete && (
                  <Pressable
                    onPress={handleDelete}
                    style={({ pressed }) => [
                      styles.menuItem,
                      styles.menuItemBorderTop,
                      pressed && { opacity: 0.7 },
                      { borderTopColor: isDark ? '#374151' : '#F3F4F6' },
                    ]}
                  >
                    <View
                      style={[
                        styles.menuItemIconWrap,
                        { backgroundColor: isDark ? 'rgba(239,68,68,0.15)' : '#FEE2E2' },
                      ]}
                    >
                      <Image source={icons.trash} style={[styles.menuItemIcon, { tintColor: '#EF4444' }]} />
                    </View>
                    <Text style={[styles.menuItemText, { color: '#EF4444' }]}>
                      Delete Group
                    </Text>
                  </Pressable>
                )}
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </>
  );
};

export default GroupCard;

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: 12,
  },

  card: {
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
    overflow: 'hidden',
  },

  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 14,
  },

  menuBtnWrap: {
    position: 'absolute',
    top: 10,
    right: 10,
    zIndex: 10,
  },

  menuBtn: {
    width: 34,
    height: 34,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },

  menuIcon: {
    width: 18,
    height: 18,
    opacity: 0.85,
  },

  groupIcon: {
    width: 56,
    height: 56,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },

  groupIconImg: {
    width: 28,
    height: 28,
    tintColor: '#FFFFFF',
  },

  groupIconFallback: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
  },

  content: {
    flex: 1,
    paddingRight: 6,
  },

  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 10,
  },

  title: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 6,
  },

  membersRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },

  avatars: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  avatar: {
    width: 24,
    height: 24,
    borderRadius: 999,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },

  avatarText: {
    fontSize: 11,
    fontWeight: '700',
  },

  membersText: {
    fontSize: 12,
    fontWeight: '500',
  },

  chevron: {
    width: 18,
    height: 18,
    opacity: 0.5,
    marginTop: 2,
  },

  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 12,
    marginTop: 6,
    borderTopWidth: 1,
  },

  label: {
    fontSize: 11,
    fontWeight: '500',
    marginBottom: 4,
  },

  value: {
    fontSize: 14,
    fontWeight: '800',
  },

  lastActivity: {
    fontSize: 11,
    marginTop: 10,
    fontWeight: '500',
  },

  actionsWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingRight: 14,
    justifyContent: 'flex-end',
    flex: 1,
  },

  actionBtn: {
    width: 62,
    height: 62,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },

  actionIcon: {
    width: 24,
    height: 24,
    tintColor: '#FFFFFF',
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.25)',
    alignItems: 'flex-end',
    justifyContent: 'flex-start',
    paddingTop: 70,
    paddingRight: 14,
  },

  menu: {
    width: 190,
    borderRadius: 18,
    borderWidth: 1,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 14,
    elevation: 10,
  },

  menuItem: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  menuItemBorderTop: {
    borderTopWidth: 1,
  },

  menuItemIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },

  menuItemIcon: {
    width: 16,
    height: 16,
  },

  menuItemText: {
    fontSize: 13,
    fontWeight: '700',
  },
});
