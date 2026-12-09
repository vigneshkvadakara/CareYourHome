import React from 'react';
import {
  KeyboardAvoidingView,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, gutter, maxContentWidth, spacing } from '../theme';

export interface ScreenProps {
  children: React.ReactNode;
  /** Fixed above the scrolling content. */
  header?: React.ReactNode;
  /** Sticky at the bottom (usually a BottomBar). */
  footer?: React.ReactNode;
  scroll?: boolean;
  refreshing?: boolean;
  onRefresh?: () => void;
  contentStyle?: StyleProp<ViewStyle>;
  /** Pad for the top safe area (default true). */
  topInset?: boolean;
  /** Pad for the bottom safe area when there is no footer (off inside tabs). */
  bottomInset?: boolean;
  keyboard?: boolean;
  backgroundColor?: string;
  testID?: string;
}

export function Screen({
  children,
  header,
  footer,
  scroll = true,
  refreshing,
  onRefresh,
  contentStyle,
  topInset = true,
  bottomInset = true,
  keyboard = false,
  backgroundColor = colors.background,
  testID,
}: ScreenProps) {
  const insets = useSafeAreaInsets();
  const bottomPad =
    spacing.xxxl + (!footer && bottomInset ? insets.bottom : 0);
  const topPad = topInset ? insets.top : 0;

  const content = scroll ? (
    <ScrollView
      style={styles.flex}
      contentContainerStyle={[styles.scrollContent, { paddingBottom: bottomPad }]}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
      refreshControl={
        onRefresh ? (
          <RefreshControl
            refreshing={!!refreshing}
            onRefresh={onRefresh}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        ) : undefined
      }
    >
      <View style={[styles.inner, contentStyle]}>{children}</View>
    </ScrollView>
  ) : (
    <View style={[styles.flex, contentStyle]}>{children}</View>
  );

  const body = (
    <View
      testID={testID}
      style={[
        styles.flex,
        { backgroundColor, paddingTop: topPad },
      ]}
    >
      {header}
      {content}
      {footer}
    </View>
  );

  if (!keyboard) {
    return body;
  }
  // Android runs edge-to-edge (gradle `edgeToEdgeEnabled`), so the window no
  // longer resizes for the keyboard and both platforms need padding.
  return (
    <KeyboardAvoidingView
      style={[styles.flex, { backgroundColor }]}
      behavior="padding"
    >
      {body}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scrollContent: { flexGrow: 1 },
  inner: {
    width: '100%',
    maxWidth: maxContentWidth,
    alignSelf: 'center',
    paddingHorizontal: gutter,
  },
});
