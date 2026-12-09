import React from 'react';
import { StyleSheet, View } from 'react-native';
import { getService } from '../data/services';
import { serviceTints } from '../theme';
import type { ServiceId } from '../types/models';

export function ServiceIcon({
  serviceId,
  size = 52,
}: {
  serviceId: ServiceId;
  size?: number;
}) {
  const service = getService(serviceId);
  const tint = serviceTints[service.tint];
  const Icon = service.icon;
  return (
    <View
      style={[
        styles.tile,
        {
          width: size,
          height: size,
          borderRadius: size * 0.32,
          backgroundColor: tint.bg,
        },
      ]}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Icon size={size * 0.5} color={tint.fg} strokeWidth={2} />
    </View>
  );
}

const styles = StyleSheet.create({
  tile: { alignItems: 'center', justifyContent: 'center' },
});
