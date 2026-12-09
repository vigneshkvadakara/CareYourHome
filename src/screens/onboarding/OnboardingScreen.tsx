import React, { useRef, useState } from 'react';
import {
  Animated,
  FlatList,
  Pressable,
  StyleSheet,
  useWindowDimensions,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  AppText,
  AwayIllustration,
  BookingIllustration,
  Button,
  HomeCareIllustration,
  LogoMark,
} from '../../components';
import { useAuth } from '../../store/AuthProvider';
import { colors, gutter, radii, spacing } from '../../theme';

const SLIDES = [
  {
    key: 'care',
    Art: HomeCareIllustration,
    title: 'Expert care for your home',
    body: 'Cleaning, inspections, electrical work and more — by trained, background-verified professionals.',
  },
  {
    key: 'away',
    Art: AwayIllustration,
    title: 'Peace of mind when you’re away',
    body: 'We look after your property and your parents, and keep you updated wherever you are.',
  },
  {
    key: 'plans',
    Art: BookingIllustration,
    title: 'Simple plans, easy booking',
    body: 'Choose a monthly or yearly membership, then book visits in just a few taps.',
  },
];

export function OnboardingScreen() {
  const { completeOnboarding } = useAuth();
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const listRef = useRef<FlatList>(null);
  const scrollX = useRef(new Animated.Value(0)).current;
  const [index, setIndex] = useState(0);
  const isLast = index === SLIDES.length - 1;
  const artWidth = Math.min(width - gutter * 2, height < 700 ? 240 : 300);

  const onMomentumEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    setIndex(Math.round(e.nativeEvent.contentOffset.x / width));
  };

  const next = () => {
    if (isLast) {
      completeOnboarding();
      return;
    }
    listRef.current?.scrollToIndex({ index: index + 1, animated: true });
    setIndex(index + 1);
  };

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <View style={styles.topBar}>
        <View style={styles.brand}>
          <LogoMark size={28} />
          <AppText variant="h3" color={colors.primaryText}>
            Care Your Home
          </AppText>
        </View>
        {!isLast && (
          <Pressable
            onPress={completeOnboarding}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel="Skip introduction"
            style={styles.skip}
          >
            <AppText variant="smallStrong" color={colors.primaryText}>
              Skip
            </AppText>
          </Pressable>
        )}
      </View>

      <Animated.FlatList
        ref={listRef}
        data={SLIDES}
        keyExtractor={item => item.key}
        horizontal
        pagingEnabled
        bounces={false}
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={onMomentumEnd}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { x: scrollX } } }],
          { useNativeDriver: true },
        )}
        scrollEventThrottle={16}
        getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
        renderItem={({ item }) => (
          <View style={[styles.slide, { width }]}>
            <item.Art width={artWidth} />
            <View style={styles.text}>
              <AppText variant="display" align="center" accessibilityRole="header">
                {item.title}
              </AppText>
              <AppText variant="body" align="center" color={colors.textSecondary}>
                {item.body}
              </AppText>
            </View>
          </View>
        )}
      />

      <View style={[styles.footer, { paddingBottom: insets.bottom + spacing.lg }]}>
        <View style={styles.dots} accessibilityLabel={`Page ${index + 1} of ${SLIDES.length}`}>
          {SLIDES.map((slide, i) => {
            const inputRange = [(i - 1) * width, i * width, (i + 1) * width];
            return (
              <Animated.View
                key={slide.key}
                style={[
                  styles.dot,
                  {
                    opacity: scrollX.interpolate({
                      inputRange,
                      outputRange: [0.35, 1, 0.35],
                      extrapolate: 'clamp',
                    }),
                    transform: [
                      {
                        scaleX: scrollX.interpolate({
                          inputRange,
                          outputRange: [1, 2.6, 1],
                          extrapolate: 'clamp',
                        }),
                      },
                    ],
                  },
                ]}
              />
            );
          })}
        </View>
        <Button title={isLast ? 'Get started' : 'Next'} onPress={next} />
        {isLast && (
          <Button
            title="I already have an account"
            variant="ghost"
            onPress={completeOnboarding}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: gutter,
    minHeight: 56,
  },
  brand: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  skip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radii.pill,
    backgroundColor: colors.primary50,
  },
  slide: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: gutter,
    gap: spacing.xxl,
  },
  text: { gap: spacing.md, maxWidth: 420 },
  footer: { paddingHorizontal: gutter, gap: spacing.md },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 14,
    marginBottom: spacing.md,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primary,
  },
});
