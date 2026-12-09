import { Lock, Phone } from 'lucide-react-native';
import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { sendOtp } from '../../api/auth';
import { errorMessage } from '../../api/client';
import {
  AppText,
  BottomBar,
  Button,
  LogoMark,
  Screen,
  TextField,
} from '../../components';
import { DEMO_PHONE } from '../../data/seed';
import type { RootScreenProps } from '../../navigation/types';
import { colors, fonts, radii, shadows, spacing } from '../../theme';
import { digitsOnly, isValidMobile } from '../../utils/validation';

export function LoginScreen({ navigation }: RootScreenProps<'Login'>) {
  const [phone, setPhone] = useState('');
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(false);
  const valid = isValidMobile(phone);

  const submit = async () => {
    if (!valid) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }
    setLoading(true);
    setError(undefined);
    try {
      await sendOtp(phone);
      navigation.navigate('Otp', { phone });
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen
      keyboard
      footer={
        <BottomBar>
          <Button
            title="Continue"
            onPress={submit}
            loading={loading}
            disabled={phone.length < 10}
            testID="login-continue"
          />
          <AppText variant="caption" align="center" color={colors.textSecondary}>
            By continuing you agree to our Terms of Service and Privacy Policy.
          </AppText>
        </BottomBar>
      }
    >
      <View style={styles.hero}>
        <View style={styles.logo}>
          <LogoMark size={52} heartColor={colors.accent} />
        </View>
        <AppText variant="display" accessibilityRole="header">
          Welcome to{'\n'}Care Your Home
        </AppText>
        <AppText variant="body" color={colors.textSecondary}>
          Enter your mobile number to sign in or create your account.
        </AppText>
      </View>

      <TextField
        label="Mobile number"
        value={phone}
        onChangeText={text => {
          setPhone(digitsOnly(text, 10));
          setError(undefined);
        }}
        keyboardType="phone-pad"
        textContentType="telephoneNumber"
        autoComplete="tel"
        placeholder="98765 43210"
        maxLength={14}
        returnKeyType="done"
        onSubmitEditing={submit}
        error={error}
        autoFocus
        accessibilityLabel="Mobile number, India plus 91"
        prefix={
          <View style={styles.prefix}>
            <Phone size={18} color={colors.textSecondary} />
            <AppText style={styles.prefixText}>+91</AppText>
            <View style={styles.prefixDivider} />
          </View>
        }
      />

      <View style={styles.note}>
        <Lock size={16} color={colors.primaryText} />
        <AppText variant="small" color={colors.textSecondary} style={styles.flex}>
          We’ll send a one-time code by SMS. We never share your number.
        </AppText>
      </View>

      {__DEV__ && (
        <View style={styles.demo}>
          <AppText variant="captionStrong" color={colors.accentText}>
            DEMO MODE
          </AppText>
          <AppText variant="small" color={colors.text}>
            Use {DEMO_PHONE} for a member account with bookings, or any other
            number to try a brand-new account. The code is always 1234.
          </AppText>
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  hero: { gap: spacing.md, marginTop: spacing.xxl, marginBottom: spacing.xxxl },
  logo: {
    width: 76,
    height: 76,
    borderRadius: radii.xl,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
    ...shadows.card,
  },
  prefix: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginRight: spacing.md },
  prefixText: { fontFamily: fonts.semibold, fontSize: 16 },
  prefixDivider: { width: 1, height: 24, backgroundColor: colors.border, marginLeft: spacing.xs },
  note: { flexDirection: 'row', gap: spacing.sm, alignItems: 'center' },
  demo: {
    marginTop: spacing.xxl,
    backgroundColor: colors.accentSoft,
    borderRadius: radii.lg,
    padding: spacing.lg,
    gap: spacing.xs,
  },
});
