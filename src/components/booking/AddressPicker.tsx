import { Plus } from 'lucide-react-native';
import React, { useEffect, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import { colors, radii, spacing } from '../../theme';
import type { Address } from '../../types/models';
import { AddressCard } from '../AddressCard';
import { AppText } from '../AppText';
import { PressableScale } from '../PressableScale';

/**
 * Saved addresses as radio options. When a new address appears (added from
 * the Add Address screen), it is selected automatically.
 */
export function AddressPicker({
  addresses,
  selectedId,
  onSelect,
  onAdd,
}: {
  addresses: Address[];
  selectedId?: string;
  onSelect: (id: string) => void;
  onAdd: () => void;
}) {
  const knownIds = useRef(new Set(addresses.map(a => a.id)));

  useEffect(() => {
    const added = addresses.filter(a => !knownIds.current.has(a.id));
    knownIds.current = new Set(addresses.map(a => a.id));
    if (added.length === 1) {
      onSelect(added[0].id);
    } else if (!selectedId && addresses.length > 0) {
      onSelect((addresses.find(a => a.isDefault) ?? addresses[0]).id);
    }
  }, [addresses, selectedId, onSelect]);

  return (
    <View style={styles.list} accessibilityRole="radiogroup">
      {addresses.map(address => (
        <AddressCard
          key={address.id}
          address={address}
          selected={address.id === selectedId}
          onPress={() => onSelect(address.id)}
        />
      ))}
      <PressableScale
        onPress={onAdd}
        scaleTo={0.98}
        accessibilityLabel="Add a new address"
        style={styles.add}
      >
        <View style={styles.plus}>
          <Plus size={18} color={colors.primaryText} strokeWidth={2.4} />
        </View>
        <AppText variant="bodyStrong" color={colors.primaryText}>
          {addresses.length ? 'Add a new address' : 'Add your address'}
        </AppText>
      </PressableScale>
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.md },
  add: {
    minHeight: 60,
    borderRadius: radii.lg,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.primary200,
    backgroundColor: colors.surface,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  plus: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.primary50,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
