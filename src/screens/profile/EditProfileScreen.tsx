import { Lock, Mail, MapPin, Phone, UserRound } from 'lucide-react-native';
import React, { useState } from 'react';
import { updateProfile } from '../../api/auth';
import { errorMessage } from '../../api/client';
import {
  AppText,
  BottomBar,
  Button,
  Header,
  Screen,
  TextField,
} from '../../components';
import type { RootScreenProps } from '../../navigation/types';
import { useAuth } from '../../store/AuthProvider';
import { useToast } from '../../store/ToastProvider';
import { colors } from '../../theme';
import { formatPhone } from '../../utils/format';
import { isValidEmail } from '../../utils/validation';

export function EditProfileScreen({ navigation }: RootScreenProps<'EditProfile'>) {
  const { user, setUser } = useAuth();
  const { showToast } = useToast();
  const [name, setName] = useState(user?.name ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [city, setCity] = useState(user?.city ?? '');
  const [errors, setErrors] = useState<{ name?: string; email?: string; form?: string }>({});
  const [saving, setSaving] = useState(false);

  const save = async () => {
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
      const updated = await updateProfile({
        name: name.trim(),
        email: email.trim() || undefined,
        city: city.trim() || undefined,
      });
      setUser(updated);
      showToast('Profile updated');
      navigation.goBack();
    } catch (e) {
      setErrors({ form: errorMessage(e) });
      setSaving(false);
    }
  };

  return (
    <Screen
      keyboard
      header={<Header title="Edit profile" />}
      footer={
        <BottomBar>
          {!!errors.form && (
            <AppText variant="small" color={colors.error} align="center">
              {errors.form}
            </AppText>
          )}
          <Button title="Save changes" onPress={save} loading={saving} />
        </BottomBar>
      }
    >
      <TextField
        label="Full name"
        value={name}
        onChangeText={setName}
        leftIcon={UserRound}
        autoCapitalize="words"
        error={errors.name}
      />
      <TextField
        label="Mobile number"
        value={formatPhone(user?.phone ?? '')}
        editable={false}
        leftIcon={Phone}
        right={<Lock size={16} color={colors.textMuted} />}
        helper="Your mobile number is used to sign in and can’t be changed here."
      />
      <TextField
        label="Email"
        optional
        value={email}
        onChangeText={setEmail}
        leftIcon={Mail}
        keyboardType="email-address"
        autoCapitalize="none"
        error={errors.email}
      />
      <TextField
        label="City"
        optional
        value={city}
        onChangeText={setCity}
        leftIcon={MapPin}
        autoCapitalize="words"
      />
    </Screen>
  );
}
