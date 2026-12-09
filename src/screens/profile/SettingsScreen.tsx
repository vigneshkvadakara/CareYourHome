import {
  Bell,
  BellRing,
  FileText,
  Gift,
  MapPin,
  ShieldCheck,
  Trash,
  UserRound,
} from 'lucide-react-native';
import React from 'react';
import { Alert, StyleSheet, Switch } from 'react-native';
import { errorMessage } from '../../api/client';
import { AppText, Card, Header, ListRow, Screen, SectionHeader } from '../../components';
import { APP_VERSION } from '../../config/contact';
import type { RootScreenProps } from '../../navigation/types';
import { useAppData } from '../../store/AppDataProvider';
import { useAuth } from '../../store/AuthProvider';
import { useToast } from '../../store/ToastProvider';
import { colors, spacing } from '../../theme';
import type { NotificationSettings } from '../../types/models';

export function SettingsScreen({ navigation }: RootScreenProps<'Settings'>) {
  const { settings, updateSettings } = useAppData();
  const { deleteAccount } = useAuth();
  const { showToast } = useToast();

  const toggle = (key: keyof NotificationSettings) => (value: boolean) => {
    updateSettings({ [key]: value }).catch(e => showToast(errorMessage(e), 'error'));
  };

  const switchFor = (key: keyof NotificationSettings, label: string) => (
    <Switch
      value={settings[key]}
      onValueChange={toggle(key)}
      trackColor={{ true: colors.primary, false: colors.borderStrong }}
      thumbColor={colors.white}
      ios_backgroundColor={colors.borderStrong}
      accessibilityLabel={label}
    />
  );

  const showLegal = (title: string) =>
    Alert.alert(title, 'The full document will be available here before launch.');

  const confirmDelete = () =>
    Alert.alert(
      'Delete your account?',
      'This permanently removes your profile, addresses and booking history. Active memberships must be cancelled with our team.',
      [
        { text: 'Keep account', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => deleteAccount().catch(e => showToast(errorMessage(e), 'error')),
        },
      ],
    );

  return (
    <Screen header={<Header title="Settings" />}>
      <SectionHeader title="Notifications" />
      <Card padded={false}>
        <ListRow
          icon={Bell}
          title="Booking updates"
          subtitle="Confirmations and status changes"
          right={switchFor('bookingUpdates', 'Booking updates')}
        />
        <ListRow
          icon={BellRing}
          title="Visit reminders"
          subtitle="A reminder before each visit"
          right={switchFor('reminders', 'Visit reminders')}
        />
        <ListRow
          icon={Gift}
          title="Offers & news"
          subtitle="Occasional plan offers"
          right={switchFor('offers', 'Offers and news')}
          last
        />
      </Card>

      <SectionHeader title="Account" style={styles.section} />
      <Card padded={false}>
        <ListRow
          icon={UserRound}
          title="Edit profile"
          onPress={() => navigation.navigate('EditProfile')}
        />
        <ListRow
          icon={MapPin}
          title="Saved addresses"
          onPress={() => navigation.navigate('SavedAddresses')}
          last
        />
      </Card>

      <SectionHeader title="Legal" style={styles.section} />
      <Card padded={false}>
        <ListRow
          icon={ShieldCheck}
          title="Privacy policy"
          onPress={() => showLegal('Privacy policy')}
        />
        <ListRow
          icon={FileText}
          title="Terms of service"
          onPress={() => showLegal('Terms of service')}
          last
        />
      </Card>

      <Card padded={false} style={styles.section}>
        <ListRow icon={Trash} title="Delete account" destructive onPress={confirmDelete} last />
      </Card>

      <AppText variant="caption" align="center" color={colors.textMuted} style={styles.version}>
        {`Version ${APP_VERSION}`}
      </AppText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  section: { marginTop: spacing.xxl },
  version: { marginTop: spacing.xxl },
});
