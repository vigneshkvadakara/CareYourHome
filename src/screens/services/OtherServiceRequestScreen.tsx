import { MessageSquarePlus } from 'lucide-react-native';
import React, { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { errorMessage } from '../../api/client';
import {
  AppText,
  BottomBar,
  Button,
  Chip,
  ChipGroup,
  Header,
  IconBadgeArt,
  Screen,
  SectionHeader,
  SegmentedControl,
  TextField,
} from '../../components';
import { AddressPicker } from '../../components/booking/AddressPicker';
import { DateStrip } from '../../components/booking/DateStrip';
import type { RootScreenProps } from '../../navigation/types';
import { useAppData } from '../../store/AppDataProvider';
import { colors, spacing } from '../../theme';

const IDEAS = [
  'Gardening',
  'Painting',
  'Pest control',
  'Carpentry',
  'Appliance repair',
  'House-sitting',
];

export function OtherServiceRequestScreen({
  navigation,
}: RootScreenProps<'OtherServiceRequest'>) {
  const { addresses, defaultAddress, submitOtherRequest } = useAppData();
  const [topics, setTopics] = useState<string[]>([]);
  const [details, setDetails] = useState('');
  const [date, setDate] = useState<string>();
  const [addressId, setAddressId] = useState(defaultAddress?.id);
  const [contact, setContact] = useState<'call' | 'whatsapp'>('call');
  const [errors, setErrors] = useState<{ details?: string; address?: string; form?: string }>({});
  const [submitting, setSubmitting] = useState(false);

  const onSelectAddress = useCallback((id: string) => setAddressId(id), []);

  const toggleTopic = (t: string) =>
    setTopics(list => (list.includes(t) ? list.filter(x => x !== t) : [...list, t]));

  const submit = async () => {
    const description = [topics.join(', '), details.trim()].filter(Boolean).join(' — ');
    const next: typeof errors = {};
    if (description.length < 10) {
      next.details = 'Please tell us a little more about what you need.';
    }
    if (!addressId) {
      next.address = 'Please add the address where you need help.';
    }
    setErrors(next);
    if (Object.keys(next).length || !addressId) {
      return;
    }
    setSubmitting(true);
    try {
      const booking = await submitOtherRequest({
        details: description,
        preferredDate: date,
        addressId,
        contactPreference: contact,
      });
      navigation.replace('BookingConfirmation', {
        bookingId: booking.id,
        kind: 'request',
      });
    } catch (e) {
      setErrors({ form: errorMessage(e) });
      setSubmitting(false);
    }
  };

  return (
    <Screen
      keyboard
      header={<Header title="Other services" />}
      footer={
        <BottomBar>
          {!!errors.form && (
            <AppText variant="small" color={colors.error} align="center">
              {errors.form}
            </AppText>
          )}
          <Button title="Submit request" onPress={submit} loading={submitting} />
        </BottomBar>
      }
    >
      <View style={styles.intro}>
        <IconBadgeArt icon={MessageSquarePlus} size={96} />
        <AppText variant="h1" align="center">
          Tell us what you need
        </AppText>
        <AppText variant="body" align="center" color={colors.textSecondary}>
          Describe your requirement and our team will call you back with the right help and a clear quote.
        </AppText>
      </View>

      <SectionHeader title="What do you need help with?" />
      <ChipGroup>
        {IDEAS.map(t => (
          <Chip
            key={t}
            label={t}
            selected={topics.includes(t)}
            showCheck
            onPress={() => toggleTopic(t)}
          />
        ))}
      </ChipGroup>
      <TextField
        label="Describe your requirement"
        value={details}
        onChangeText={text => {
          setDetails(text);
          setErrors(e => ({ ...e, details: undefined }));
        }}
        multiline
        placeholder="e.g. Someone to water the plants and collect mail twice a week while I’m travelling."
        error={errors.details}
        containerStyle={styles.field}
        maxLength={600}
      />

      <SectionHeader title="Preferred date" style={styles.section} />
      <AppText variant="small" color={colors.textSecondary} style={styles.hint}>
        Optional — leave it blank if you’re flexible.
      </AppText>
      <DateStrip value={date} onChange={d => setDate(d === date ? undefined : d)} />

      <SectionHeader title="Where do you need help?" style={styles.section} />
      {!!errors.address && (
        <AppText variant="small" color={colors.error} style={styles.hint}>
          {errors.address}
        </AppText>
      )}
      <AddressPicker
        addresses={addresses}
        selectedId={addressId}
        onSelect={onSelectAddress}
        onAdd={() => navigation.navigate('AddEditAddress')}
      />

      <SectionHeader title="How should we contact you?" style={styles.section} />
      <SegmentedControl
        segments={[
          { value: 'call', label: 'Phone call' },
          { value: 'whatsapp', label: 'WhatsApp' },
        ]}
        value={contact}
        onChange={setContact}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  intro: { alignItems: 'center', gap: spacing.sm, marginBottom: spacing.xxl },
  field: { marginTop: spacing.lg },
  section: { marginTop: spacing.xl },
  hint: { marginTop: -spacing.sm, marginBottom: spacing.md },
});
