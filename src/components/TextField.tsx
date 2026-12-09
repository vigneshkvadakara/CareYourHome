import type { LucideIcon } from 'lucide-react-native';
import React, { forwardRef, useState } from 'react';
import {
  StyleSheet,
  TextInput,
  View,
  type StyleProp,
  type TextInputInstance,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';
import { colors, fonts, radii, spacing } from '../theme';
import { AppText } from './AppText';

export interface TextFieldProps extends TextInputProps {
  label?: string;
  error?: string;
  helper?: string;
  leftIcon?: LucideIcon;
  /** Rendered inside the field before the input (e.g. "+91"). */
  prefix?: React.ReactNode;
  right?: React.ReactNode;
  optional?: boolean;
  containerStyle?: StyleProp<ViewStyle>;
}

export const TextField = forwardRef<TextInputInstance, TextFieldProps>(
  function TextFieldInner(
    {
      label,
      error,
      helper,
      leftIcon: LeftIcon,
      prefix,
      right,
      optional,
      multiline,
      containerStyle,
      onFocus,
      onBlur,
      style,
      accessibilityLabel,
      ...rest
    },
    ref,
  ) {
    const [focused, setFocused] = useState(false);
    const borderColor = error
      ? colors.error
      : focused
      ? colors.primary
      : colors.border;

    return (
      <View style={[styles.container, containerStyle]}>
        {!!label && (
          <AppText variant="smallStrong" color={colors.text} style={styles.label}>
            {label}
            {optional && (
              <AppText variant="small" color={colors.textMuted}>
                {'  (optional)'}
              </AppText>
            )}
          </AppText>
        )}
        <View
          style={[
            styles.field,
            multiline && styles.fieldMultiline,
            { borderColor },
            focused && styles.focused,
          ]}
        >
          {LeftIcon && (
            <LeftIcon
              size={20}
              color={focused ? colors.primary : colors.textMuted}
              style={styles.icon}
            />
          )}
          {prefix}
          <TextInput
            ref={ref}
            {...rest}
            multiline={multiline}
            accessibilityLabel={accessibilityLabel ?? label}
            placeholderTextColor={colors.placeholder}
            selectionColor={colors.primary}
            cursorColor={colors.primary}
            onFocus={e => {
              setFocused(true);
              onFocus?.(e);
            }}
            onBlur={e => {
              setFocused(false);
              onBlur?.(e);
            }}
            style={[styles.input, multiline && styles.inputMultiline, style]}
          />
          {right}
        </View>
        {error ? (
          <AppText
            variant="caption"
            color={colors.error}
            style={styles.message}
            accessibilityLiveRegion="polite"
          >
            {error}
          </AppText>
        ) : helper ? (
          <AppText variant="caption" color={colors.textSecondary} style={styles.message}>
            {helper}
          </AppText>
        ) : null}
      </View>
    );
  },
);

const styles = StyleSheet.create({
  container: { marginBottom: spacing.lg },
  label: { marginBottom: spacing.sm },
  field: {
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderRadius: radii.lg,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.lg,
  },
  focused: { backgroundColor: '#FBFEFC' },
  fieldMultiline: {
    alignItems: 'flex-start',
    paddingVertical: spacing.md,
  },
  icon: { marginRight: spacing.md },
  input: {
    flex: 1,
    fontFamily: fonts.medium,
    fontSize: 16,
    color: colors.text,
    paddingVertical: spacing.md,
  },
  inputMultiline: {
    minHeight: 96,
    textAlignVertical: 'top',
    paddingVertical: 0,
    lineHeight: 22,
  },
  message: { marginTop: spacing.xs + 2 },
});
