import { MapPin, Plus } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import {
  AddressCard,
  BottomBar,
  Button,
  EmptyState,
  Header,
  IconButton,
  Screen,
} from '../../components';
import type { RootScreenProps } from '../../navigation/types';
import { useAppData } from '../../store/AppDataProvider';
import { colors, spacing } from '../../theme';

export function SavedAddressesScreen({ navigation }: RootScreenProps<'SavedAddresses'>) {
  const { addresses } = useAppData();
  const add = () => navigation.navigate('AddEditAddress');

  return (
    <Screen
      header={
        <Header
          title="Saved addresses"
          right={
            addresses.length ? (
              <IconButton
                icon={Plus}
                variant="tinted"
                color={colors.primaryText}
                accessibilityLabel="Add a new address"
                onPress={add}
              />
            ) : undefined
          }
        />
      }
      footer={
        addresses.length ? (
          <BottomBar>
            <Button title="Add a new address" leftIcon={Plus} onPress={add} />
          </BottomBar>
        ) : undefined
      }
    >
      {addresses.length === 0 ? (
        <EmptyState
          icon={MapPin}
          title="No saved addresses"
          message="Add your home, office or your parents’ home for faster booking."
          actionLabel="Add address"
          onAction={add}
        />
      ) : (
        <View style={styles.list}>
          {addresses.map(address => (
            <AddressCard
              key={address.id}
              address={address}
              onEdit={() => navigation.navigate('AddEditAddress', { addressId: address.id })}
            />
          ))}
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.md },
});
