import { ArrowRight, ChevronRight } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import type { ServiceCategory } from '../data/services';
import { colors, spacing } from '../theme';
import { AppText } from './AppText';
import { Button } from './Button';
import { Card } from './Card';
import { ServiceIcon } from './ServiceIcon';

interface ServiceCardProps {
  service: ServiceCategory;
  onPress: () => void;
  onBook?: () => void;
  style?: StyleProp<ViewStyle>;
}

/** Compact grid tile for Home. */
export function ServiceGridCard({ service, onPress, style }: ServiceCardProps) {
  return (
    <Card
      onPress={onPress}
      style={[styles.grid, style]}
      accessibilityLabel={`${service.name}. ${service.shortDescription}`}
      accessibilityHint="Opens service details"
    >
      <ServiceIcon serviceId={service.id} size={48} />
      <View style={styles.gridText}>
        <AppText variant="h3" numberOfLines={2}>
          {service.name}
        </AppText>
        <AppText variant="caption" color={colors.textSecondary} numberOfLines={2}>
          {service.shortDescription}
        </AppText>
      </View>
      <View style={styles.gridCta}>
        <AppText variant="smallStrong" color={colors.primaryText}>
          View details
        </AppText>
        <ChevronRight size={16} color={colors.primaryText} strokeWidth={2.4} />
      </View>
    </Card>
  );
}

/**
 * Full-width card for the Services tab, with both CTAs. The card itself is not
 * pressable so screen readers can reach each button.
 */
export function ServiceListCard({ service, onPress, onBook, style }: ServiceCardProps) {
  return (
    <Card style={[styles.list, style]}>
      <View style={styles.listTop}>
        <ServiceIcon serviceId={service.id} size={56} />
        <View style={styles.flex}>
          <AppText variant="h3">{service.name}</AppText>
          <AppText variant="small" color={colors.textSecondary}>
            {service.shortDescription}
          </AppText>
        </View>
      </View>
      {service.subServices.length > 0 && (
        <AppText variant="caption" color={colors.textMuted} numberOfLines={2}>
          {service.subServices.map(s => s.name).join(' · ')}
        </AppText>
      )}
      <View style={styles.listActions}>
        <Button
          title="View details"
          variant="secondary"
          size="sm"
          onPress={onPress}
          style={styles.flex}
        />
        <Button
          title={service.bookable ? 'Book now' : 'Request'}
          variant="cta"
          size="sm"
          onPress={onBook ?? onPress}
          style={styles.flex}
          accessibilityLabel={`${service.bookable ? 'Book' : 'Request'} ${service.name}`}
        />
      </View>
    </Card>
  );
}

/** Wide banner-style card for "Other Services". */
export function ServiceWideCard({ service, onPress, style }: ServiceCardProps) {
  return (
    <Card
      onPress={onPress}
      style={[styles.wide, style]}
      accessibilityLabel={`${service.name}. ${service.shortDescription}`}
      accessibilityHint="Opens a short request form"
    >
      <ServiceIcon serviceId={service.id} size={48} />
      <View style={styles.flex}>
        <AppText variant="h3">{service.name}</AppText>
        <AppText variant="small" color={colors.textSecondary}>
          {service.shortDescription}
        </AppText>
      </View>
      <View style={styles.arrow}>
        <ArrowRight size={18} color={colors.primaryText} strokeWidth={2.4} />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  grid: { gap: spacing.md, minHeight: 176 },
  gridText: { flex: 1, gap: spacing.xs },
  gridCta: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  list: { gap: spacing.md },
  listTop: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  listActions: { flexDirection: 'row', gap: spacing.sm },
  wide: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  arrow: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.primary50,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
