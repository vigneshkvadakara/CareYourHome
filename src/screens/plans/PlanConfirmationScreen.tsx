import { MessageCircle, Phone } from 'lucide-react-native';
import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText, Button, Card, PlanPrice, SuccessBurst } from '../../components';
import { getPlan } from '../../data/plans';
import type { RootScreenProps } from '../../navigation/types';
import { colors, gutter, maxContentWidth, spacing } from '../../theme';
import { callSupport, whatsappSupport } from '../../utils/contact';

export function PlanConfirmationScreen({
  route,
  navigation,
}: RootScreenProps<'PlanConfirmation'>) {
  const { planId, cycle, isChange } = route.params;
  const plan = getPlan(planId);
  const insets = useSafeAreaInsets();

  const goTo = (screen: 'HomeTab' | 'ServicesTab') =>
    navigation.reset({ index: 0, routes: [{ name: 'Main', params: { screen } }] });

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + spacing.xxl }]}
      >
        <View style={styles.hero}>
          <SuccessBurst />
          <AppText variant="display" align="center" accessibilityRole="header">
            {isChange ? 'Change requested!' : 'Request received!'}
          </AppText>
          <AppText variant="body" align="center" color={colors.textSecondary}>
            {isChange
              ? `Our team will call you to confirm your move to ${plan.name}. Your current plan stays active until then.`
              : `Our team will call you within 24 hours to complete payment and activate your ${plan.name} membership.`}
          </AppText>
        </View>

        <Card style={styles.card}>
          <AppText variant="caption" color={colors.textSecondary}>
            {cycle === 'monthly' ? 'Monthly plan' : 'Yearly plan'}
          </AppText>
          <AppText variant="h1">{plan.name}</AppText>
          <PlanPrice plan={plan} cycle={cycle} size="sm" />
        </Card>

        {!isChange && (
          <AppText variant="small" align="center" color={colors.textSecondary} style={styles.note}>
            You can start booking visits now — we’ll confirm them as soon as your plan is active.
          </AppText>
        )}

        <View style={styles.actions}>
          <Button title="Book a service" onPress={() => goTo('ServicesTab')} />
          <Button title="Back to home" variant="outline" onPress={() => goTo('HomeTab')} />
        </View>

        <View style={styles.helpRow}>
          <Button
            title="Call us"
            leftIcon={Phone}
            variant="secondary"
            size="md"
            onPress={callSupport}
            style={styles.flex}
          />
          <Button
            title="WhatsApp"
            leftIcon={MessageCircle}
            variant="secondary"
            size="md"
            onPress={() => whatsappSupport(`Hi, I just requested the ${plan.name} plan.`)}
            style={styles.flex}
          />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  content: {
    paddingHorizontal: gutter,
    width: '100%',
    maxWidth: maxContentWidth,
    alignSelf: 'center',
  },
  hero: { alignItems: 'center', gap: spacing.sm, marginBottom: spacing.xl },
  card: { gap: spacing.xs, alignItems: 'center' },
  note: { marginTop: spacing.lg },
  actions: { gap: spacing.md, marginTop: spacing.xxl },
  helpRow: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.xxl },
});
