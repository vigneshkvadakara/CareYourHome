import { ShieldCheck } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { DEMO_OTP, OTP_LENGTH, sendOtp } from '../../api/auth';
import { errorMessage } from '../../api/client';
import {
  AppText,
  BottomBar,
  Button,
  Header,
  IconBadgeArt,
  OtpInput,
  Screen,
} from '../../components';
import type { RootScreenProps } from '../../navigation/types';
import { useAuth } from '../../store/AuthProvider';
import { useToast } from '../../store/ToastProvider';
import { colors, spacing } from '../../theme';
import { formatPhone } from '../../utils/format';

const RESEND_SECONDS = 30;

export function OtpScreen({ route, navigation }: RootScreenProps<'Otp'>) {
  const { phone } = route.params;
  const { signIn } = useAuth();
  const { showToast } = useToast();
  const [code, setCode] = useState('');
  const [error, setError] = useState<string>();
  const [verifying, setVerifying] = useState(false);
  const [seconds, setSeconds] = useState(RESEND_SECONDS);

  useEffect(() => {
    if (seconds <= 0) {
      return;
    }
    const t = setTimeout(() => setSeconds(s => s - 1), 1000);
    return () => clearTimeout(t);
  }, [seconds]);

  const verify = async (value = code) => {
    if (value.length !== OTP_LENGTH || verifying) {
      return;
    }
    setVerifying(true);
    setError(undefined);
    try {
      // On success the navigator switches to the signed-in screens.
      await signIn(phone, value);
    } catch (e) {
      setError(errorMessage(e));
      setCode('');
      setVerifying(false);
    }
  };

  const resend = async () => {
    try {
      await sendOtp(phone);
      setSeconds(RESEND_SECONDS);
      setCode('');
      setError(undefined);
      showToast('A new code is on its way');
    } catch (e) {
      showToast(errorMessage(e), 'error');
    }
  };

  return (
    <Screen
      keyboard
      header={<Header />}
      footer={
        <BottomBar>
          <Button
            title="Verify & continue"
            onPress={() => verify()}
            loading={verifying}
            disabled={code.length !== OTP_LENGTH}
            testID="otp-verify"
          />
        </BottomBar>
      }
    >
      <View style={styles.hero}>
        <IconBadgeArt icon={ShieldCheck} size={104} />
        <AppText variant="h1" align="center" accessibilityRole="header">
          Verify your number
        </AppText>
        <AppText variant="body" align="center" color={colors.textSecondary}>
          Enter the {OTP_LENGTH}-digit code sent to{'\n'}
          <AppText variant="bodyStrong">{formatPhone(phone)}</AppText>
        </AppText>
        <Pressable
          onPress={() => navigation.goBack()}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Change mobile number"
        >
          <AppText variant="smallStrong" color={colors.primaryText}>
            Change number
          </AppText>
        </Pressable>
      </View>

      <OtpInput
        value={code}
        onChange={value => {
          setCode(value);
          setError(undefined);
        }}
        onComplete={verify}
        error={!!error}
        length={OTP_LENGTH}
      />

      {!!error && (
        <AppText
          variant="small"
          align="center"
          color={colors.error}
          style={styles.error}
          accessibilityLiveRegion="assertive"
        >
          {error}
        </AppText>
      )}

      <View style={styles.resend}>
        {seconds > 0 ? (
          <AppText variant="small" color={colors.textSecondary}>
            Resend code in 0:{String(seconds).padStart(2, '0')}
          </AppText>
        ) : (
          <Pressable onPress={resend} hitSlop={12} accessibilityRole="button">
            <AppText variant="smallStrong" color={colors.primaryText}>
              Didn’t get it? Resend code
            </AppText>
          </Pressable>
        )}
      </View>

      {__DEV__ && (
        <AppText variant="caption" align="center" color={colors.textMuted}>
          Demo code: {DEMO_OTP}
        </AppText>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    alignItems: 'center',
    gap: spacing.md,
    marginTop: spacing.md,
    marginBottom: spacing.xxxl,
  },
  error: { marginTop: spacing.md },
  resend: { alignItems: 'center', marginTop: spacing.xxl, marginBottom: spacing.md },
});
