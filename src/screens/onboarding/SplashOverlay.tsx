import React, { useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { AppText, LogoMark } from '../../components';
import { colors, radii, shadows, spacing } from '../../theme';

/**
 * Branded splash shown while the session is restored. It continues the green
 * native launch screen, then fades out over the first real screen.
 */
export function SplashOverlay({ visible }: { visible: boolean }) {
  const [mounted, setMounted] = useState(true);
  const fade = useRef(new Animated.Value(1)).current;
  const intro = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(intro, {
      toValue: 1,
      useNativeDriver: true,
      speed: 6,
      bounciness: 8,
    }).start();
  }, [intro]);

  useEffect(() => {
    if (!visible) {
      Animated.timing(fade, {
        toValue: 0,
        duration: 350,
        useNativeDriver: true,
      }).start(() => setMounted(false));
    }
  }, [visible, fade]);

  if (!mounted) {
    return null;
  }

  return (
    <Animated.View
      style={[StyleSheet.absoluteFill, styles.bg, { opacity: fade }]}
      pointerEvents={visible ? 'auto' : 'none'}
      accessible
      accessibilityLabel="Care Your Home is loading"
    >
      <Animated.View
        style={[
          styles.center,
          {
            opacity: intro,
            transform: [
              {
                scale: intro.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0.8, 1],
                }),
              },
            ],
          },
        ]}
      >
        <View style={styles.tile}>
          <LogoMark size={68} color={colors.primary} heartColor={colors.accent} />
        </View>
        <AppText variant="display" color={colors.white} style={styles.name}>
          Care Your Home
        </AppText>
        <AppText variant="bodyMedium" color={colors.white}>
          Caring for your home & family
        </AppText>
      </Animated.View>
      <AppText variant="caption" color={colors.white} style={styles.footer}>
        Verified professionals · Peace of mind
      </AppText>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  bg: {
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  center: { alignItems: 'center' },
  tile: {
    width: 112,
    height: 112,
    borderRadius: radii.xxl,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xxl,
    ...shadows.raised,
  },
  name: { marginBottom: spacing.xs },
  footer: { position: 'absolute', bottom: 56, opacity: 0.9 },
});
