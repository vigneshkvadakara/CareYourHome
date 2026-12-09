import {
  Building,
  HeartHandshake,
  House,
  MapPin,
  Pencil,
  type LucideIcon,
} from 'lucide-react-native';
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { colors, radii, spacing } from '../theme';
import type { Address, AddressLabel } from '../types/models';
import { formatPhone } from '../utils/format';
import { AppText } from './AppText';
import { PressableScale } from './PressableScale';
import { StatusPill } from './StatusPill';

export const ADDRESS_ICONS: Record<AddressLabel, LucideIcon> = {
  Home: House,
  Office: Building,
  "Parents' Home": HeartHandshake,
  Other: MapPin,
};

export function addressLines(address: Address): string {
  return [address.line1, address.street, address.landmark, `${address.city} – ${address.pin}`]
    .filter(Boolean)
    .join(', ');
}

export function AddressCard({
  address,
  selected,
  onPress,
  onEdit,
}: {
  address: Address;
  /** When defined the card behaves like a radio option. */
  selected?: boolean;
  onPress?: () => void;
  onEdit?: () => void;
}) {
  const Icon = ADDRESS_ICONS[address.label];
  const selectable = selected !== undefined;
  const content = (
    <View style={styles.row}>
      <View style={styles.icon}>
        <Icon size={20} color={colors.primaryText} />
      </View>
      <View style={styles.body}>
        <View style={styles.titleRow}>
          <AppText variant="bodyStrong">{address.label}</AppText>
          {address.isDefault && <StatusPill label="Default" tone="neutral" />}
        </View>
        <AppText variant="small" color={colors.textSecondary}>
          {addressLines(address)}
        </AppText>
        {!!address.contactName && (
          <AppText variant="caption" color={colors.textSecondary} style={styles.contact}>
            {`On-site contact: ${address.contactName}${
              address.contactPhone ? ` · ${formatPhone(address.contactPhone)}` : ''
            }`}
          </AppText>
        )}
      </View>
      {onEdit && (
        <Pressable
          onPress={onEdit}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel={`Edit ${address.label} address`}
          style={styles.edit}
        >
          <Pencil size={18} color={colors.primaryText} />
        </Pressable>
      )}
      {selectable && (
        <View style={[styles.radio, selected && styles.radioOn]}>
          {selected && <View style={styles.dot} />}
        </View>
      )}
    </View>
  );

  if (!onPress) {
    return <View style={styles.card}>{content}</View>;
  }
  return (
    <PressableScale
      onPress={onPress}
      scaleTo={0.98}
      accessibilityRole={selectable ? 'radio' : 'button'}
      accessibilityState={selectable ? { selected, checked: selected } : undefined}
      accessibilityLabel={`${address.label}. ${addressLines(address)}`}
      style={[styles.card, selected && styles.selected]}
    >
      {content}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radii.lg,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    padding: spacing.lg,
  },
  selected: { borderColor: colors.primary, backgroundColor: '#F6FBF7' },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md },
  icon: {
    width: 40,
    height: 40,
    borderRadius: radii.md,
    backgroundColor: colors.primary50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: { flex: 1, gap: 2 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flexWrap: 'wrap' },
  contact: { marginTop: spacing.xs },
  edit: { padding: spacing.xs },
  radio: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  radioOn: { borderColor: colors.primary },
  dot: { width: 12, height: 12, borderRadius: 6, backgroundColor: colors.primary },
});
