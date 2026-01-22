import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Animated,
  Dimensions,
  useColorScheme,
  StatusBar,
  Image,
} from 'react-native'; 
import { SafeAreaView } from 'react-native-safe-area-context';

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('window');

const slides = [
  {
    title: 'Welcome to Split Pay',
    description:
      'The simplest way to split bills and track shared expenses with friends, roommates, and travel groups.',
    icon: require('../../assets/welcome/img1.png'),
  },
  {
    title: 'Create Groups',
    description:
      'Organize your expenses by creating groups for trips, roommates, events, or any shared activity.',
    icon: require('../../assets/welcome/img2.png'),
  },
  {
    title: 'Add Expenses',
    description:
      'Quickly log who paid for what. Split costs equally, by custom amounts, or by percentage shares.',
    icon: require('../../assets/welcome/img3.png'),
  },
  {
    title: 'Track Balances',
    description:
      'See who owes what in real-time. All calculations are automatic and always up to date.',
    icon: require('../../assets/welcome/img4.png'),
  },
  {
    title: 'Settle Up',
    description:
      'Mark payments as complete with one tap. Keep everyone in sync and make splitting fair and easy.',
    icon: require('../../assets/welcome/img5.png'),
  },
];

const WelcomeScreen = ({ navigation }) => {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';

  const [currentSlide, setCurrentSlide] = useState(0);
  const [direction, setDirection] = useState(1);

  const translateX = useRef(new Animated.Value(0)).current;
  const slideOpacity = useRef(new Animated.Value(1)).current;
  const slideScale = useRef(new Animated.Value(1)).current;

  const iconScale = useRef(new Animated.Value(0)).current;
  const iconRotate = useRef(new Animated.Value(0)).current;

  const titleY = useRef(new Animated.Value(18)).current;
  const titleOpacity = useRef(new Animated.Value(0)).current;
  const descY = useRef(new Animated.Value(18)).current;
  const descOpacity = useRef(new Animated.Value(0)).current;

  const slide = slides[currentSlide];

  const bgTop = isDark ? '#030712' : '#F9FAFB';
  const bgBottom = isDark ? '#111827' : '#F3F4F6';

  const runIconIntro = () => {
    iconScale.setValue(0);
    iconRotate.setValue(0);

    Animated.parallel([
      Animated.spring(iconScale, {
        toValue: 1,
        stiffness: 200,
        damping: 16,
        mass: 0.8,
        useNativeDriver: true,
      }),
      Animated.timing(iconRotate, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const runTextIntro = () => {
    titleY.setValue(18);
    titleOpacity.setValue(0);
    descY.setValue(18);
    descOpacity.setValue(0);

    Animated.sequence([
      Animated.delay(60),
      Animated.parallel([
        Animated.timing(titleOpacity, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(titleY, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
      ]),
      Animated.delay(80),
      Animated.parallel([
        Animated.timing(descOpacity, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(descY, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
      ]),
    ]).start();
  };

  const animateToSlide = (nextIndex) => {
    if (nextIndex === currentSlide) return;

    const nextDirection = nextIndex > currentSlide ? 1 : -1;
    setDirection(nextDirection);

    Animated.parallel([
      Animated.timing(translateX, {
        toValue: -nextDirection * SCREEN_W * 0.7,
        duration: 260,
        useNativeDriver: true,
      }),
      Animated.timing(slideOpacity, {
        toValue: 0,
        duration: 220,
        useNativeDriver: true,
      }),
      Animated.timing(slideScale, {
        toValue: 0.9,
        duration: 260,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setCurrentSlide(nextIndex);
      translateX.setValue(nextDirection * SCREEN_W * 0.7);
      slideOpacity.setValue(0);
      slideScale.setValue(0.9);

      Animated.parallel([
        Animated.timing(translateX, {
          toValue: 0,
          duration: 320,
          useNativeDriver: true,
        }),
        Animated.timing(slideOpacity, {
          toValue: 1,
          duration: 280,
          useNativeDriver: true,
        }),
        Animated.spring(slideScale, {
          toValue: 1,
          stiffness: 220,
          damping: 20,
          mass: 0.9,
          useNativeDriver: true,
        }),
      ]).start();

      runIconIntro();
      runTextIntro();
    });
  };

  const handleNext = () => {
    if (currentSlide < slides.length - 1) {
      animateToSlide(currentSlide + 1);
    } else {
      navigation.navigate('Home');
    }
  };

  const handleSkip = () => {
    navigation.navigate('Home');
  };

  useEffect(() => {
    runIconIntro();
    runTextIntro();
  }, []);

  const iconRotateDeg = iconRotate.interpolate({
    inputRange: [0, 1],
    outputRange: ['-180deg', '0deg'],
  });

  const activeDotWidth = useMemo(() => 32, []);
  const inactiveDotWidth = useMemo(() => 8, []);

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: isDark ? '#030712' : '#F9FAFB' }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

      <View style={styles.header}>
        <View style={styles.logoBox} />
        {currentSlide < slides.length - 1 ? (
          <Pressable onPress={handleSkip} style={({ pressed }) => [styles.skipBtn, pressed && { opacity: 0.7 }]}>
            <Text style={[styles.skipText, { color: isDark ? '#9CA3AF' : '#6B7280' }]}>
              Skip
            </Text>
          </Pressable>
        ) : (
          <View style={{ width: 70 }} />
        )}
      </View>

      <View style={styles.content}>
        <Animated.View
          style={[
            styles.slideWrap,
            {
              opacity: slideOpacity,
              transform: [{ translateX }, { scale: slideScale }],
            },
          ]}
        >
          {/* Icon */}
          <View style={styles.iconArea}>
            <Animated.Image
              source={slide.icon}
              style={styles.icon}
              resizeMode="contain"
            />
          </View>

          <Animated.Text
            style={[
              styles.title,
              {
                color: isDark ? '#FFFFFF' : '#111827',
                opacity: titleOpacity,
                transform: [{ translateY: titleY }],
              },
            ]}
          >
            {slide.title}
          </Animated.Text>

          <Animated.Text
            style={[
              styles.desc,
              {
                color: isDark ? '#9CA3AF' : '#6B7280',
                opacity: descOpacity,
                transform: [{ translateY: descY }],
              },
            ]}
          >
            {slide.description}
          </Animated.Text>
        </Animated.View>
      </View>

      <View style={styles.dotsRow}>
        {slides.map((_, idx) => {
          const isActive = idx === currentSlide;
          return (
            <Pressable
              key={idx}
              onPress={() => animateToSlide(idx)}
              style={({ pressed }) => [styles.dotBtn, pressed && { transform: [{ scale: 0.95 }] }]}
            >
              <Animated.View
                style={[
                  styles.dot,
                  {
                    width: isActive ? activeDotWidth : inactiveDotWidth,
                    opacity: isActive ? 1 : 0.5,
                    backgroundColor: isActive
                      ? (isDark ? '#2DD4BF' : '#14B8A6')
                      : (isDark ? '#374151' : '#D1D5DB'),
                  },
                ]}
              />
            </Pressable>
          );
        })}
      </View>

      <View style={styles.bottom}>
        <Pressable
          onPress={handleNext}
          style={({ pressed }) => [styles.primaryBtnWrap, pressed && { transform: [{ scale: 0.98 }] }]}
        >
          {currentSlide === slides.length - 1 ? (
            <View style={[styles.primaryBtn, { backgroundColor: '#14B8A6' }]}>
              <Text style={styles.primaryBtnText}>Get Started</Text>
            </View>
          ) : (
            <View
              style={[
                styles.primaryBtn,
                { backgroundColor: '#2B7FFF' },
              ]}
            >
              <Text style={styles.primaryBtnText}>Continue</Text>
            </View>
          )}
        </Pressable>
      </View>
    </SafeAreaView>
  );
};

export default WelcomeScreen;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    width: SCREEN_W,
    height: SCREEN_H,
  },

  header: {
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  skipBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
  },

  skipText: {
    fontSize: 15,
    fontWeight: '700',
  },

  content: {
    flex: 1,
    paddingHorizontal: 28,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },

  slideWrap: {
    width: '100%',
    maxWidth: 380,
    alignItems: 'center',
  },

  iconArea: {
    marginBottom: 26,
    width: 220,
    height: 220,
    alignItems: 'center',
    justifyContent: 'center',
  },

  icon: {
    // width: 78,
    // height: 78,
    // tintColor: '#FFFFFF',
  },

  title: {
    fontSize: 28,
    fontWeight: '900',
    textAlign: 'center',
    marginBottom: 12,
    paddingHorizontal: 10,
    letterSpacing: -0.3,
  },

  desc: {
    fontSize: 17,
    lineHeight: 26,
    textAlign: 'center',
    paddingHorizontal: 10,
    fontWeight: '500',
  },

  dotsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 18,
  },

  dotBtn: {
    paddingVertical: 8,
    paddingHorizontal: 2,
  },

  dot: {
    height: 8,
    borderRadius: 999,
  },

  bottom: {
    paddingHorizontal: 24,
    paddingBottom: 28,
    paddingTop: 10,
  },

  primaryBtnWrap: {
    width: '100%',
  },

  primaryBtn: {
    width: '100%',
    paddingVertical: 16,
    paddingHorizontal: 18,
    borderRadius: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 14,
    elevation: 8,
  },

  primaryBtnText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
  },
});
