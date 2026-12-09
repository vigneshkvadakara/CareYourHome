import React, { useRef, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  TextInput,
  View,
  type TextInputInstance,
} from 'react-native';
import { colors, fonts, radii, spacing } from '../theme';
import { digitsOnly } from '../utils/validation';
import { AppText } from './AppText';

export interface OtpInputProps {
  value: string;
  onChange: (value: string) => void;
  length?: number;
  error?: boolean;
  autoFocus?: boolean;
  onComplete?: (value: string) => void;
}

/** One hidden input behind individual digit boxes (works with SMS autofill). */
export function OtpInput({
  value,
  onChange,
  length = 4,
  error = false,
  autoFocus = true,
  onComplete,
}: OtpInputProps) {
  const inputRef = useRef<TextInputInstance>(null);
  const [focused, setFocused] = useState(autoFocus);

  return (
    <Pressable
      onPress={() => inputRef.current?.focus()}
      accessible={false}
      style={styles.row}
    >
      {Array.from({ length }, (_, i) => {
        const digit = value[i] ?? '';
        const active = focused && i === Math.min(value.length, length - 1);
        return (
          <View
            key={i}
            style={[
              styles.box,
              !!digit && styles.filled,
              active && styles.active,
              error && styles.error,
            ]}
          >
            <AppText style={styles.digit} maxFontSizeMultiplier={1.2}>
              {digit}
            </AppText>
          </View>
        );
      })}
      <TextInput
        ref={inputRef}
        value={value}
        onChangeText={text => {
          const next = digitsOnly(text).slice(0, length);
          onChange(next);
          if (next.length === length) {
            onComplete?.(next);
          }
        }}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        autoFocus={autoFocus}
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete="sms-otp"
        maxLength={length}
        caretHidden
        accessibilityLabel={`${length}-digit verification code`}
        style={styles.hiddenInput}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.md,
  },
  box: {
    width: 60,
    height: 64,
    borderRadius: radii.lg,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filled: { borderColor: colors.primary200 },
  active: { borderColor: colors.primary, borderWidth: 2 },
  error: { borderColor: colors.error, backgroundColor: colors.errorSoft },
  digit: { fontFamily: fonts.bold, fontSize: 26, lineHeight: 32 },
  hiddenInput: {
    ...StyleSheet.absoluteFill,
    opacity: 0.01,
    color: 'transparent',
  },
});
