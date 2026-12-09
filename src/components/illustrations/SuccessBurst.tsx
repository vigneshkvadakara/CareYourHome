import { Check } from 'lucide-react-native';
import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { colors } from '../../theme';

const CONFETTI = [
  { angle: -60, distance: 86, size: 10, color: colors.accent },
  { angle: -15, distance: 92, size: 8, color: colors.primary200 },
  { angle: 30, distance: 84, size: 12, color: colors.primary },
  { angle: 80, distance: 90, size: 7, color: colors.accent },
  { angle: 140, distance: 88, size: 10, color: colors.primary200 },
  { angle: 195, distance: 92, size: 8, color: colors.accent },
  { angle: 245, distance: 84, size: 9, color: colors.primary },
];

/** Animated success mark: the disc pops in, the check appears, confetti spreads out. */
export function SuccessBurst({
  tone = 'green',
}: {
  tone?: 'green' | 'amber';
}) {
  const pop = useRef(new Animated.Value(0)).current;
  const check = useRef(new Animated.Value(0)).current;
  const spread = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.spring(pop, { toValue: 1, useNativeDriver: true, speed: 10, bounciness: 12 }),
      Animated.parallel([
        Animated.timing(check, { toValue: 1, duration: 220, useNativeDriver: true }),
        Animated.timing(spread, { toValue: 1, duration: 500, useNativeDriver: true }),
      ]),
    ]).start();
  }, [pop, check, spread]);

  const main = tone === 'amber' ? colors.accent : colors.primary;
  const ring = tone === 'amber' ? colors.accentSoft : colors.primary100;
  const checkColor = tone === 'amber' ? colors.text : colors.white;

  return (
    <View style={styles.wrap} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {CONFETTI.map((c, i) => {
        const rad = (c.angle * Math.PI) / 180;
        return (
          <Animated.View
            key={i}
            style={[
              styles.confetti,
              {
                width: c.size,
                height: c.size,
                borderRadius: c.size / 2,
                backgroundColor: c.color,
                opacity: spread,
                transform: [
                  {
                    translateX: spread.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0, Math.cos(rad) * c.distance],
                    }),
                  },
                  {
                    translateY: spread.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0, Math.sin(rad) * c.distance],
                    }),
                  },
                ],
              },
            ]}
          />
        );
      })}
      <Animated.View style={[styles.ring, { backgroundColor: ring, transform: [{ scale: pop }] }]}>
        <View style={[styles.disc, { backgroundColor: main }]}>
          <Animated.View style={{ opacity: check, transform: [{ scale: check }] }}>
            <Check size={48} color={checkColor} strokeWidth={3} />
          </Animated.View>
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { width: 200, height: 200, alignItems: 'center', justifyContent: 'center' },
  confetti: { position: 'absolute' },
  ring: {
    width: 132,
    height: 132,
    borderRadius: 66,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disc: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
