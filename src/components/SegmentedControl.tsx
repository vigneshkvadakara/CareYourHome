import React, { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, View } from 'react-native';
import { colors, radii, shadows, spacing } from '../theme';
import { AppText } from './AppText';

export interface Segment<T extends string> {
  value: T;
  label: string;
  badge?: string;
}

export function SegmentedControl<T extends string>({
  segments,
  value,
  onChange,
}: {
  segments: Segment<T>[];
  value: T;
  onChange: (value: T) => void;
}) {
  const [width, setWidth] = useState(0);
  const index = Math.max(
    segments.findIndex(s => s.value === value),
    0,
  );
  const translate = useRef(new Animated.Value(index)).current;
  const segmentWidth = width > 0 ? (width - 8) / segments.length : 0;

  useEffect(() => {
    Animated.spring(translate, {
      toValue: index,
      useNativeDriver: true,
      speed: 20,
      bounciness: 4,
    }).start();
  }, [index, translate]);

  return (
    <View
      style={styles.track}
      onLayout={e => setWidth(e.nativeEvent.layout.width)}
      accessibilityRole="tablist"
    >
      {segmentWidth > 0 && (
        <Animated.View
          style={[
            styles.thumb,
            {
              width: segmentWidth,
              transform: [
                {
                  translateX: translate.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0, segmentWidth],
                  }),
                },
              ],
            },
          ]}
        />
      )}
      {segments.map(segment => {
        const selected = segment.value === value;
        return (
          <Pressable
            key={segment.value}
            onPress={() => onChange(segment.value)}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            accessibilityLabel={
              segment.badge ? `${segment.label}, ${segment.badge}` : segment.label
            }
            style={styles.segment}
          >
            <AppText
              variant={selected ? 'smallStrong' : 'smallMedium'}
              color={selected ? colors.primaryText : colors.textSecondary}
              numberOfLines={1}
              maxFontSizeMultiplier={1.3}
            >
              {segment.label}
            </AppText>
            {!!segment.badge && (
              <View style={styles.badge}>
                <AppText
                  variant="captionStrong"
                  color={colors.accentText}
                  maxFontSizeMultiplier={1.2}
                >
                  {segment.badge}
                </AppText>
              </View>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    flexDirection: 'row',
    backgroundColor: colors.primary50,
    borderRadius: radii.pill,
    padding: 4,
  },
  thumb: {
    position: 'absolute',
    top: 4,
    bottom: 4,
    left: 4,
    borderRadius: radii.pill,
    backgroundColor: colors.surface,
    ...shadows.card,
  },
  segment: {
    flex: 1,
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs + 2,
    paddingHorizontal: spacing.sm,
  },
  badge: {
    backgroundColor: colors.accentSoft,
    borderRadius: radii.pill,
    paddingHorizontal: 6,
    paddingVertical: 1,
  },
});
