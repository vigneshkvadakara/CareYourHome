import React, { useEffect, useRef } from 'react';
import {
  Animated,
  StyleSheet,
  View,
  type DimensionValue,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { colors, radii, spacing } from '../theme';
import { Card } from './Card';

function usePulse() {
  const opacity = useRef(new Animated.Value(0.55)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 1, duration: 700, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.55, duration: 700, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [opacity]);
  return opacity;
}

export function Skeleton({
  width = '100%',
  height = 16,
  radius = radii.sm,
  style,
}: {
  width?: DimensionValue;
  height?: number;
  radius?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const opacity = usePulse();
  return (
    <Animated.View
      style={[
        { width, height, borderRadius: radius, backgroundColor: colors.skeleton, opacity },
        style,
      ]}
    />
  );
}

/** Screen readers announce one "Loading" instead of many empty shapes. */
export function SkeletonGroup({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View
      style={style}
      accessible
      accessibilityLabel="Loading"
      accessibilityRole="progressbar"
    >
      {children}
    </View>
  );
}

export function BookingCardSkeleton() {
  return (
    <Card style={styles.card}>
      <View style={styles.row}>
        <Skeleton width={44} height={44} radius={14} />
        <View style={styles.flex}>
          <Skeleton width="60%" height={16} />
          <Skeleton width="40%" height={12} style={styles.gap} />
        </View>
      </View>
      <Skeleton width="80%" height={12} style={styles.gapLg} />
      <Skeleton width="50%" height={12} style={styles.gap} />
    </Card>
  );
}

export function ServiceGridSkeleton({ columns = 2 }: { columns?: number }) {
  return (
    <View style={styles.grid}>
      {Array.from({ length: 6 }, (_, i) => (
        <Card key={i} style={[styles.tile, { flexBasis: `${100 / columns - 4}%` }]}>
          <Skeleton width={48} height={48} radius={16} />
          <Skeleton width="80%" height={14} style={styles.gapLg} />
          <Skeleton width="95%" height={10} style={styles.gap} />
          <Skeleton width="60%" height={10} style={styles.gap} />
        </Card>
      ))}
    </View>
  );
}

export function ListSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <SkeletonGroup style={styles.list}>
      {Array.from({ length: rows }, (_, i) => (
        <BookingCardSkeleton key={i} />
      ))}
    </SkeletonGroup>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  card: { gap: 0 },
  gap: { marginTop: spacing.sm },
  gapLg: { marginTop: spacing.lg },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  tile: { flexGrow: 1, minHeight: 150 },
  list: { gap: spacing.md },
});
