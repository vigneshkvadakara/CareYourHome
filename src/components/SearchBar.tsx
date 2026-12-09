import { Search, X } from 'lucide-react-native';
import React from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { colors, fonts, radii, shadows, spacing } from '../theme';
import { AppText } from './AppText';
import { PressableScale } from './PressableScale';

export const SEARCH_PLACEHOLDER = 'What service do you need?';

/** Tappable search field that opens the Search screen. */
export function SearchButton({ onPress }: { onPress: () => void }) {
  return (
    <PressableScale
      onPress={onPress}
      scaleTo={0.98}
      accessibilityLabel="Search services"
      accessibilityHint="Opens search"
      style={[styles.bar, shadows.card]}
    >
      <Search size={20} color={colors.primary} strokeWidth={2.2} />
      <AppText variant="bodyMedium" color={colors.placeholder} numberOfLines={1}>
        {SEARCH_PLACEHOLDER}
      </AppText>
    </PressableScale>
  );
}

export function SearchInput({
  value,
  onChangeText,
  autoFocus,
}: {
  value: string;
  onChangeText: (text: string) => void;
  autoFocus?: boolean;
}) {
  return (
    <View style={[styles.bar, styles.inputBar]}>
      <Search size={20} color={colors.primary} strokeWidth={2.2} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        autoFocus={autoFocus}
        placeholder={SEARCH_PLACEHOLDER}
        placeholderTextColor={colors.placeholder}
        selectionColor={colors.primary}
        returnKeyType="search"
        autoCorrect={false}
        accessibilityLabel="Search services"
        style={styles.input}
      />
      {value.length > 0 && (
        <Pressable
          onPress={() => onChangeText('')}
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel="Clear search"
        >
          <X size={18} color={colors.textMuted} />
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    minHeight: 54,
    borderRadius: radii.lg,
    backgroundColor: colors.surface,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  inputBar: { borderWidth: 1.5, borderColor: colors.primary },
  input: {
    flex: 1,
    fontFamily: fonts.medium,
    fontSize: 16,
    color: colors.text,
    paddingVertical: spacing.md,
  },
});
