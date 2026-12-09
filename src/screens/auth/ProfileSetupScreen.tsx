import { Mail, MapPin, UserRound } from 'lucide-react-native';
import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { errorMessage } from '../../api/client';
import {
  AppText,
  BottomBar,
  Button,
  Header,
  Screen,
  TextField,
} from '../../components';
import { useAuth } from '../../store/AuthProvider';
import { colors, spacing } from '../../theme';
import { isValidEmail } from '../../utils/validation';

export function ProfileSetupScreen() {
  const { completeProfile, user } = useAuth();
  const [name, setName] = useState(user?.name ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [city, setCity] = useState(user?.city ?? '');
  const [errors, setErrors] = useState<{ name?: string; email?: string; form?: string }>({});
  const [saving, setSaving] = useState(false);

  const submit = async () => {
    const next: typeof errors = {};
    if (name.trim().length < 2) {
      next.name = 'Please enter your full name';
    }
    if (email.trim() && !isValidEmail(email)) {
      next.email = 'Please enter a valid email address';
    }
    setErrors(next);
    if (Object.keys(next).length) {
      return;
    }
    setSaving(true);
    try {
      await completeProfile({
        name: name.trim(),
        email: email.trim() || undefined,
        city: city.trim() || undefined,
      });
    } catch (e) {
      setErrors({ form: errorMessage(e) });
      setSaving(false);
    }
  };

  return (
    <Screen
      keyboard
      header={<Header showBack={false} />}
      footer={
        <BottomBar>
          {!!errors.form && (
            <AppText variant="small" color={colors.error} align="center">
              {errors.form}
            </AppText>
          )}
          <Button title="Continue" onPress={submit} loading={saving} />
        </BottomBar>
      }
    >
      <View style={styles.hero}>
        <AppText variant="display" accessibilityRole="header">
          Nice to meet you!
        </AppText>
        <AppText variant="body" color={colors.textSecondary}>
          A few details help our team greet you and reach you about your visits.
        </AppText>
      </View>
      <TextField
        label="Full name"
        value={name}
        onChangeText={setName}
        placeholder="e.g. Anita Thomas"
        leftIcon={UserRound}
        autoCapitalize="words"
        textContentType="name"
        autoComplete="name"
        error={errors.name}
        autoFocus
      />
      <TextField
        label="Email"
        optional
        value={email}
        onChangeText={setEmail}
        placeholder="you@example.com"
        leftIcon={Mail}
        keyboardType="email-address"
        autoCapitalize="none"
        textContentType="emailAddress"
        autoComplete="email"
        error={errors.email}
        helper="For booking receipts and inspection reports"
      />
      <TextField
        label="City"
        optional
        value={city}
        onChangeText={setCity}
        placeholder="e.g. Kochi"
        leftIcon={MapPin}
        autoCapitalize="words"
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { gap: spacing.sm, marginBottom: spacing.xxl },
});
