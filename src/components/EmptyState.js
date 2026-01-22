import React from 'react';
import { View, Text, StyleSheet, Pressable, Image, useColorScheme } from 'react-native';

const EmptyState = ({ icon, title, description, actionLabel, onAction }) => {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';

  return (
    <View style={styles.wrap}>
      <View
        style={[
          styles.iconCircle,
          { backgroundColor: isDark ? '#1F2937' : '#F3F4F6' },
        ]}
      >
        {!!icon && (
          <Image
            source={icon}
            style={[
              styles.icon,
              { tintColor: isDark ? '#4B5563' : '#9CA3AF' },
            ]}
            resizeMode="contain"
          />
        )}
      </View>

      <Text style={[styles.title, { color: isDark ? '#FFFFFF' : '#111827' }]}>
        {title}
      </Text>

      <Text style={[styles.description, { color: isDark ? '#9CA3AF' : '#6B7280' }]}>
        {description}
      </Text>

      {!!actionLabel && typeof onAction === 'function' && (
        <Pressable
          onPress={onAction}
          style={({ pressed }) => [
            styles.button,
            pressed && { opacity: 0.85, transform: [{ scale: 0.98 }] },
          ]}
        >
          <Text style={styles.buttonText}>{actionLabel}</Text>
        </Pressable>
      )}
    </View>
  );
};

export default EmptyState;

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 64,
    paddingHorizontal: 24,
  },

  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },

  icon: {
    width: 40,
    height: 40,
  },

  title: {
    fontSize: 18,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 8,
  },

  description: {
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 18,
    maxWidth: 320,
    lineHeight: 20,
  },

  button: {
    paddingHorizontal: 22,
    paddingVertical: 12,
    backgroundColor: '#14B8A6',
    borderRadius: 14,
  },

  buttonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
});
