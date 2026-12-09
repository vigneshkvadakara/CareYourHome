import { CircleAlert, CircleCheck, Info } from 'lucide-react-native';
import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AccessibilityInfo, Animated, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from '../components/AppText';
import { colors, radii, shadows, spacing } from '../theme';

type ToastType = 'success' | 'error' | 'info';

interface ToastContextValue {
  showToast: (message: string, type?: ToastType) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

const ICONS = { success: CircleCheck, error: CircleAlert, info: Info };
const ICON_COLORS = {
  success: colors.primary200,
  error: '#FF9B9B',
  info: '#9CC7F5',
};

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const insets = useSafeAreaInsets();
  const [toast, setToast] = useState<{ message: string; type: ToastType } | null>(
    null,
  );
  const anim = useRef(new Animated.Value(0)).current;
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback(
    (message: string, type: ToastType = 'success') => {
      if (timer.current) {
        clearTimeout(timer.current);
      }
      setToast({ message, type });
      AccessibilityInfo.announceForAccessibility(message);
      Animated.spring(anim, { toValue: 1, useNativeDriver: true, speed: 14 }).start();
      timer.current = setTimeout(() => {
        Animated.timing(anim, { toValue: 0, duration: 200, useNativeDriver: true }).start(
          () => setToast(null),
        );
      }, 2800);
    },
    [anim],
  );

  const value = useMemo(() => ({ showToast }), [showToast]);
  const Icon = toast ? ICONS[toast.type] : null;

  return (
    <ToastContext.Provider value={value}>
      {children}
      {toast && Icon && (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.toast,
            {
              top: insets.top + spacing.sm,
              opacity: anim,
              transform: [
                {
                  translateY: anim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [-20, 0],
                  }),
                },
              ],
            },
          ]}
        >
          <View style={styles.row}>
            <Icon size={20} color={ICON_COLORS[toast.type]} />
            <AppText variant="smallMedium" color={colors.white} style={styles.text}>
              {toast.message}
            </AppText>
          </View>
        </Animated.View>
      )}
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used inside ToastProvider');
  }
  return ctx;
}

const styles = StyleSheet.create({
  toast: {
    position: 'absolute',
    left: spacing.lg,
    right: spacing.lg,
    alignItems: 'center',
  },
  row: {
    maxWidth: 520,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: '#24302A',
    borderRadius: radii.lg,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    ...shadows.raised,
  },
  text: { flexShrink: 1 },
});
