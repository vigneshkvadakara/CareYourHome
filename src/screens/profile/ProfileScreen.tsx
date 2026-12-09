import {
  Crown,
  Headset,
  Info,
  LogOut,
  MapPin,
  Pencil,
  Settings,
} from 'lucide-react-native';
import React from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import {
  AppText,
  Avatar,
  Card,
  Header,
  IconButton,
  ListRow,
  MembershipCard,
  Screen,
} from '../../components';
import { APP_VERSION } from '../../config/contact';
import type { TabScreenProps } from '../../navigation/types';
import { useAppData } from '../../store/AppDataProvider';
import { useAuth } from '../../store/AuthProvider';
import { colors, spacing } from '../../theme';
import { formatPhone } from '../../utils/format';
import { PlansBanner } from '../home/PlansBanner';

export function ProfileScreen({ navigation }: TabScreenProps<'ProfileTab'>) {
  const { user, signOut } = useAuth();
  const { membership, bookings, addresses } = useAppData();

  const confirmSignOut = () =>
    Alert.alert('Log out?', 'You can sign in again anytime with your mobile number.', [
      { text: 'Stay signed in', style: 'cancel' },
      { text: 'Log out', style: 'destructive', onPress: () => signOut() },
    ]);

  return (
    <Screen bottomInset={false} header={<Header variant="large" title="Profile" />}>
      <Card style={styles.profile}>
        <Avatar name={user?.name ?? ''} size={64} />
        <View style={styles.flex}>
          <AppText variant="h2">{user?.name}</AppText>
          <AppText variant="small" color={colors.textSecondary}>
            {formatPhone(user?.phone ?? '')}
          </AppText>
          {!!user?.email && (
            <AppText variant="small" color={colors.textSecondary} numberOfLines={1}>
              {user.email}
            </AppText>
          )}
        </View>
        <IconButton
          icon={Pencil}
          variant="tinted"
          color={colors.primaryText}
          accessibilityLabel="Edit profile"
          onPress={() => navigation.navigate('EditProfile')}
        />
      </Card>

      <View style={styles.section}>
        {membership ? (
          <MembershipCard
            membership={membership}
            bookings={bookings}
            onPress={() => navigation.navigate('Membership')}
          />
        ) : (
          <PlansBanner onPress={() => navigation.navigate('Plans')} />
        )}
      </View>

      <Card padded={false} style={styles.section}>
        <ListRow
          icon={Crown}
          title="My membership"
          subtitle={membership ? 'Plan, visits and benefits' : 'Explore plans'}
          onPress={() => navigation.navigate('Membership')}
        />
        <ListRow
          icon={MapPin}
          title="Saved addresses"
          subtitle={addresses.length ? `${addresses.length} saved` : 'Add your home address'}
          onPress={() => navigation.navigate('SavedAddresses')}
        />
        <ListRow
          icon={Headset}
          title="Help & support"
          subtitle="Call, WhatsApp or email us"
          onPress={() => navigation.navigate('Support')}
        />
        <ListRow
          icon={Settings}
          title="Settings"
          subtitle="Notifications and account"
          onPress={() => navigation.navigate('Settings')}
        />
        <ListRow
          icon={Info}
          title="About Care Your Home"
          onPress={() => navigation.navigate('About')}
          last
        />
      </Card>

      <Card padded={false} style={styles.section}>
        <ListRow icon={LogOut} title="Log out" destructive onPress={confirmSignOut} last />
      </Card>

      <AppText variant="caption" align="center" color={colors.textMuted} style={styles.version}>
        {`Care Your Home · Version ${APP_VERSION}`}
      </AppText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  profile: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  section: { marginTop: spacing.xl },
  version: { marginTop: spacing.xxl },
});
