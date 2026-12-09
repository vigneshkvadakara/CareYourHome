import { PhoneCall } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { CONTACT } from '../config/contact';
import { colors, radii, spacing } from '../theme';
import { callHelpline } from '../utils/contact';
import { AppText } from './AppText';
import { Button } from './Button';

export function EmergencyCard() {
  return (
    <View style={styles.card}>
      <View style={styles.icon}>
        <PhoneCall size={22} color={colors.text} />
      </View>
      <View style={styles.flex}>
        <AppText variant="h3">Need urgent help?</AppText>
        <AppText variant="small" color={colors.textSecondary}>
          {`24/7 helpline · ${CONTACT.helplineDisplay}`}
        </AppText>
      </View>
      <Button
        title="Call"
        size="sm"
        fullWidth={false}
        onPress={callHelpline}
        accessibilityLabel="Call the 24/7 helpline"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.accentSoft,
    borderRadius: radii.xl,
    padding: spacing.lg,
  },
  icon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
