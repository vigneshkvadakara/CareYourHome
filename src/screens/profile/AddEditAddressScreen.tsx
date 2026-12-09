import { CircleAlert, LocateFixed, Trash } from 'lucide-react-native';
import React, { useState } from 'react';
import { Alert, StyleSheet, Switch, View } from 'react-native';
import { errorMessage } from '../../api/client';
import {
  ADDRESS_ICONS,
  AppText,
  BottomBar,
  Button,
  Chip,
  ChipGroup,
  Header,
  IconButton,
  Screen,
  SectionHeader,
  TextField,
} from '../../components';
import type { RootScreenProps } from '../../navigation/types';
import { detectCurrentAddress, LocationError } from '../../services/location';
import { useAppData } from '../../store/AppDataProvider';
import { useToast } from '../../store/ToastProvider';
import { colors, radii, spacing } from '../../theme';
import type { AddressInput, AddressLabel } from '../../types/models';
import { digitsOnly, validateAddress, type AddressErrors } from '../../utils/validation';

const LABELS: AddressLabel[] = ['Home', "Parents' Home", 'Office', 'Other'];

export function AddEditAddressScreen({ route, navigation }: RootScreenProps<'AddEditAddress'>) {
  const { addresses, saveAddress, removeAddress } = useAppData();
  const { showToast } = useToast();
  const existing = addresses.find(a => a.id === route.params?.addressId);

  const [form, setForm] = useState<AddressInput>(
    existing ?? {
      label: 'Home',
      line1: '',
      street: '',
      landmark: '',
      city: '',
      pin: '',
      contactName: '',
      contactPhone: '',
      isDefault: addresses.length === 0,
    },
  );
  const [errors, setErrors] = useState<AddressErrors>({});
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState<string>();
  const [saving, setSaving] = useState(false);

  const set = <K extends keyof AddressInput>(key: K, value: AddressInput[K]) => {
    setForm(f => ({ ...f, [key]: value }));
    setErrors(e => ({ ...e, [key]: undefined }));
  };

  const useLocation = async () => {
    setLocating(true);
    setLocationError(undefined);
    try {
      const { coords, fields } = await detectCurrentAddress();
      setForm(f => ({
        ...f,
        coords,
        line1: fields.line1 ?? f.line1,
        street: fields.street ?? f.street,
        city: fields.city ?? f.city,
        pin: fields.pin ?? f.pin,
      }));
      setErrors({});
      showToast(
        fields.street || fields.city
          ? 'Location found — please check the details'
          : 'Location saved — please type your address',
        'info',
      );
    } catch (e) {
      setLocationError(
        e instanceof LocationError
          ? e.message
          : 'We couldn’t detect your location. Please type your address below.',
      );
    } finally {
      setLocating(false);
    }
  };

  const save = async () => {
    const found = validateAddress(form);
    setErrors(found);
    if (Object.keys(found).length) {
      return;
    }
    setSaving(true);
    try {
      await saveAddress(form);
      showToast(existing ? 'Address updated' : 'Address saved');
      navigation.goBack();
    } catch (e) {
      showToast(errorMessage(e), 'error');
      setSaving(false);
    }
  };

  const confirmDelete = () => {
    if (!existing) {
      return;
    }
    Alert.alert('Delete this address?', `${existing.label} will be removed from your saved addresses.`, [
      { text: 'Keep', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await removeAddress(existing.id);
            showToast('Address deleted');
            navigation.goBack();
          } catch (e) {
            showToast(errorMessage(e), 'error');
          }
        },
      },
    ]);
  };

  return (
    <Screen
      keyboard
      header={
        <Header
          title={existing ? 'Edit address' : 'Add address'}
          right={
            existing ? (
              <IconButton
                icon={Trash}
                variant="plain"
                color={colors.error}
                accessibilityLabel="Delete address"
                onPress={confirmDelete}
              />
            ) : undefined
          }
        />
      }
      footer={
        <BottomBar>
          <Button title="Save address" onPress={save} loading={saving} testID="address-save" />
        </BottomBar>
      }
    >
      <Button
        title={locating ? 'Finding your location…' : 'Use my current location'}
        leftIcon={LocateFixed}
        variant="secondary"
        loading={locating}
        onPress={useLocation}
        accessibilityHint="Fills in the address using your phone’s location"
      />
      {!!locationError && (
        <View style={styles.locError} accessibilityLiveRegion="polite">
          <CircleAlert size={18} color={colors.error} />
          <AppText variant="small" color={colors.text} style={styles.flex}>
            {locationError}
          </AppText>
        </View>
      )}

      <SectionHeader title="Save as" style={styles.section} />
      <ChipGroup>
        {LABELS.map(label => (
          <Chip
            key={label}
            label={label}
            icon={ADDRESS_ICONS[label]}
            selected={form.label === label}
            onPress={() => set('label', label)}
          />
        ))}
      </ChipGroup>

      <View style={styles.section}>
        <TextField
          label="House / flat / building"
          value={form.line1}
          onChangeText={v => set('line1', v)}
          placeholder="e.g. Flat 4B, Green Meadows"
          error={errors.line1}
          textContentType="streetAddressLine1"
        />
        <TextField
          label="Street / area"
          value={form.street}
          onChangeText={v => set('street', v)}
          placeholder="e.g. Infopark Road, Kakkanad"
          error={errors.street}
          textContentType="streetAddressLine2"
        />
        <TextField
          label="Landmark"
          optional
          value={form.landmark ?? ''}
          onChangeText={v => set('landmark', v)}
          placeholder="e.g. Opposite the bus stop"
        />
        <View style={styles.row}>
          <TextField
            label="City"
            value={form.city}
            onChangeText={v => set('city', v)}
            placeholder="Kochi"
            error={errors.city}
            containerStyle={styles.flex}
            textContentType="addressCity"
          />
          <TextField
            label="PIN code"
            value={form.pin}
            onChangeText={v => set('pin', digitsOnly(v, 6))}
            placeholder="682030"
            keyboardType="number-pad"
            maxLength={6}
            error={errors.pin}
            containerStyle={styles.pin}
            textContentType="postalCode"
          />
        </View>
      </View>

      <SectionHeader title="Someone else at this address?" />
      <AppText variant="small" color={colors.textSecondary} style={styles.hint}>
        Helpful for your parents’ home, or if you’re away during the visit.
      </AppText>
      <TextField
        label="Contact name"
        optional
        value={form.contactName ?? ''}
        onChangeText={v => set('contactName', v)}
        placeholder="e.g. Joseph Thomas (Father)"
        autoCapitalize="words"
      />
      <TextField
        label="Contact mobile"
        optional
        value={form.contactPhone ?? ''}
        onChangeText={v => set('contactPhone', digitsOnly(v, 10))}
        placeholder="10-digit mobile number"
        keyboardType="phone-pad"
        error={errors.contactPhone}
      />

      <View style={styles.defaultRow}>
        <View style={styles.flex}>
          <AppText variant="bodyStrong">Set as default address</AppText>
          <AppText variant="small" color={colors.textSecondary}>
            Used automatically when you book
          </AppText>
        </View>
        <Switch
          value={!!form.isDefault}
          onValueChange={v => set('isDefault', v)}
          trackColor={{ true: colors.primary, false: colors.borderStrong }}
          thumbColor={colors.white}
          ios_backgroundColor={colors.borderStrong}
          accessibilityLabel="Set as default address"
          disabled={existing?.isDefault}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  section: { marginTop: spacing.xl },
  row: { flexDirection: 'row', gap: spacing.md },
  pin: { width: 130 },
  hint: { marginTop: -spacing.sm, marginBottom: spacing.md },
  locError: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.md,
    backgroundColor: colors.errorSoft,
    borderRadius: radii.md,
    padding: spacing.md,
  },
  defaultRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: spacing.lg,
  },
});
