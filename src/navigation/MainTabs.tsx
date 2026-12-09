import {
  createBottomTabNavigator,
  type BottomTabBarButtonProps,
} from '@react-navigation/bottom-tabs';
import { PlatformPressable } from '@react-navigation/elements';
import {
  Bell,
  CalendarCheck,
  House,
  LayoutGrid,
  UserRound,
  type LucideIcon,
} from 'lucide-react-native';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '../components';
import { MyBookingsScreen } from '../screens/bookings/MyBookingsScreen';
import { HomeScreen } from '../screens/home/HomeScreen';
import { NotificationsScreen } from '../screens/notifications/NotificationsScreen';
import { ProfileScreen } from '../screens/profile/ProfileScreen';
import { ServicesScreen } from '../screens/services/ServicesScreen';
import { useAppData } from '../store/AppDataProvider';
import { colors, fonts, shadows } from '../theme';
import type { MainTabParamList } from './types';

const Tab = createBottomTabNavigator<MainTabParamList>();

const TABS: Record<keyof MainTabParamList, { label: string; icon: LucideIcon }> = {
  HomeTab: { label: 'Home', icon: House },
  ServicesTab: { label: 'Services', icon: LayoutGrid },
  BookingsTab: { label: 'Bookings', icon: CalendarCheck },
  NotificationsTab: { label: 'Notifications', icon: Bell },
  ProfileTab: { label: 'Profile', icon: UserRound },
};

function TabIcon({ icon: Icon, focused }: { icon: LucideIcon; focused: boolean }) {
  return (
    <View style={[styles.pill, focused && styles.pillActive]}>
      <Icon
        size={22}
        color={focused ? colors.primary : colors.textMuted}
        strokeWidth={focused ? 2.4 : 2}
      />
    </View>
  );
}

type TabRenderer = (props: { focused: boolean }) => React.ReactNode;

/** Keeps the Android ripple soft and inside the tab instead of a large grey circle. */
function TabButton(props: BottomTabBarButtonProps) {
  return (
    <PlatformPressable
      {...props}
      android_ripple={{ color: colors.primary50, borderless: false }}
    />
  );
}

/** Render functions are built once at module level so they stay stable across renders. */
const RENDERERS = Object.fromEntries(
  Object.entries(TABS).map(([name, tab]) => [
    name,
    {
      icon: (({ focused }) => <TabIcon icon={tab.icon} focused={focused} />) as TabRenderer,
      label: (({ focused }) => <TabLabel label={tab.label} focused={focused} />) as TabRenderer,
    },
  ]),
) as Record<keyof MainTabParamList, { icon: TabRenderer; label: TabRenderer }>;

function TabLabel({ label, focused }: { label: string; focused: boolean }) {
  return (
    <AppText
      variant="caption"
      color={focused ? colors.primaryText : colors.textMuted}
      numberOfLines={1}
      adjustsFontSizeToFit
      minimumFontScale={0.8}
      maxFontSizeMultiplier={1.15}
      style={[styles.label, focused && styles.labelActive]}
    >
      {label}
    </AppText>
  );
}

export function MainTabs() {
  const { unreadCount } = useAppData();
  return (
    <Tab.Navigator
      screenOptions={({ route }) => {
        const tab = TABS[route.name];
        return {
          headerShown: false,
          tabBarStyle: styles.bar,
          tabBarItemStyle: styles.item,
          tabBarIcon: RENDERERS[route.name].icon,
          tabBarLabel: RENDERERS[route.name].label,
          tabBarButton: TabButton,
          tabBarAccessibilityLabel: tab.label,
          tabBarHideOnKeyboard: true,
          sceneStyle: { backgroundColor: colors.background },
        };
      }}
    >
      <Tab.Screen name="HomeTab" component={HomeScreen} />
      <Tab.Screen name="ServicesTab" component={ServicesScreen} />
      <Tab.Screen name="BookingsTab" component={MyBookingsScreen} />
      <Tab.Screen
        name="NotificationsTab"
        component={NotificationsScreen}
        options={{
          tabBarBadge: unreadCount > 0 ? (unreadCount > 9 ? '9+' : unreadCount) : undefined,
          tabBarBadgeStyle: styles.badge,
          tabBarAccessibilityLabel:
            unreadCount > 0 ? `Notifications, ${unreadCount} unread` : 'Notifications',
        }}
      />
      <Tab.Screen name="ProfileTab" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  bar: {
    backgroundColor: colors.surface,
    borderTopColor: colors.border,
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: 6,
    ...shadows.bar,
  },
  item: { paddingTop: 2 },
  pill: {
    width: 52,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillActive: { backgroundColor: colors.primary50 },
  label: { fontSize: 11, lineHeight: 14, marginTop: 2 },
  labelActive: { fontFamily: fonts.bold },
  badge: {
    backgroundColor: colors.error,
    color: colors.white,
    fontFamily: fonts.bold,
    fontSize: 10,
    lineHeight: 15,
    minWidth: 18,
    height: 18,
  },
});
