import type { LucideIcon } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { colors, shadows } from '../../theme';

/**
 * Lightweight spot illustration for empty/error states: a soft disc, a white
 * tile holding an icon, and a few decorative dots.
 */
export function IconBadgeArt({
  icon: Icon,
  tone = 'green',
  size = 132,
}: {
  icon: LucideIcon;
  tone?: 'green' | 'red' | 'amber';
  size?: number;
}) {
  const disc =
    tone === 'red' ? colors.errorSoft : tone === 'amber' ? colors.accentSoft : colors.primary50;
  const iconColor =
    tone === 'red' ? colors.error : tone === 'amber' ? colors.accentText : colors.primary;
  const tile = size * 0.6;
  return (
    <View
      style={[styles.disc, { width: size, height: size, borderRadius: size / 2, backgroundColor: disc }]}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <View style={[styles.tile, { width: tile, height: tile, borderRadius: tile * 0.3 }]}>
        <Icon size={tile * 0.46} color={iconColor} strokeWidth={1.8} />
      </View>
      <View style={[styles.dot, styles.dotA, { backgroundColor: colors.accent }]} />
      <View style={[styles.dot, styles.dotB, { backgroundColor: colors.primary200 }]} />
      <View style={[styles.dot, styles.dotC, { backgroundColor: colors.primary }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  disc: { alignItems: 'center', justifyContent: 'center' },
  tile: {
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.raised,
  },
  dot: { position: 'absolute', borderRadius: 99 },
  dotA: { width: 12, height: 12, top: '14%', right: '12%' },
  dotB: { width: 16, height: 16, bottom: '12%', left: '10%' },
  dotC: { width: 8, height: 8, top: '22%', left: '16%' },
});
