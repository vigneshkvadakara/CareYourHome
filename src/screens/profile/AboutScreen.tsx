import {
  HeartHandshake,
  Headset,
  Mail,
  Phone,
  ShieldCheck,
  Wallet,
  type LucideIcon,
} from 'lucide-react-native';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import {
  AppText,
  Card,
  Header,
  InfoRow,
  LogoMark,
  Screen,
  SectionHeader,
  ServiceIcon,
} from '../../components';
import { APP_VERSION, CONTACT } from '../../config/contact';
import { SERVICES } from '../../data/services';
import { colors, radii, shadows, spacing } from '../../theme';

const PILLARS: { icon: LucideIcon; title: string; body: string }[] = [
  {
    icon: ShieldCheck,
    title: 'Verified professionals',
    body: 'Identity-verified, background-checked and trained.',
  },
  {
    icon: HeartHandshake,
    title: 'Care for your parents',
    body: 'Kind caretakers and regular updates for the family.',
  },
  {
    icon: Wallet,
    title: 'Simple, honest plans',
    body: 'Clear monthly visits. No surprise charges.',
  },
  {
    icon: Headset,
    title: 'Always reachable',
    body: 'Real people on call, WhatsApp and email.',
  },
];

export function AboutScreen() {
  return (
    <Screen header={<Header title="About us" />}>
      <View style={styles.hero}>
        <View style={styles.logo}>
          <LogoMark size={60} heartColor={colors.accent} />
        </View>
        <AppText variant="display" align="center">
          Care Your Home
        </AppText>
        <AppText variant="bodyMedium" align="center" color={colors.textSecondary}>
          Caring for your home & family — whether you’re home or away.
        </AppText>
      </View>

      <Card style={styles.story}>
        <AppText variant="h3">Our story</AppText>
        <AppText variant="body" color={colors.textSecondary}>
          Many families live far from the homes and parents they love. Care Your Home was started
          so that every home is looked after and every parent has someone to rely on — with the
          same care you would give yourself.
        </AppText>
        <AppText variant="body" color={colors.textSecondary}>
          From cleaning and inspections to well-being visits and travel help, one trusted team
          takes care of it all.
        </AppText>
      </Card>

      <SectionHeader title="Why families choose us" style={styles.section} />
      <View style={styles.pillars}>
        {PILLARS.map(({ icon: Icon, title, body }) => (
          <Card key={title} style={styles.pillar}>
            <View style={styles.pillarIcon}>
              <Icon size={22} color={colors.primaryText} />
            </View>
            <AppText variant="bodyStrong">{title}</AppText>
            <AppText variant="small" color={colors.textSecondary}>
              {body}
            </AppText>
          </Card>
        ))}
      </View>

      <SectionHeader title="What we do" style={styles.section} />
      <Card style={styles.services}>
        {SERVICES.map(s => (
          <View key={s.id} style={styles.serviceRow}>
            <ServiceIcon serviceId={s.id} size={36} />
            <AppText variant="bodyMedium">{s.name}</AppText>
          </View>
        ))}
      </Card>

      <SectionHeader title="Contact" style={styles.section} />
      <Card style={styles.contact}>
        <InfoRow icon={Phone} label="Phone" value={CONTACT.phoneDisplay} />
        <InfoRow icon={Mail} label="Email" value={CONTACT.email} />
        <InfoRow icon={Headset} label="Hours" value={CONTACT.hours} last />
      </Card>

      <AppText variant="caption" align="center" color={colors.textMuted} style={styles.version}>
        {`Version ${APP_VERSION} · Made with care in India`}
      </AppText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', gap: spacing.sm, marginVertical: spacing.lg },
  logo: {
    width: 96,
    height: 96,
    borderRadius: radii.xxl,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
    ...shadows.card,
  },
  story: { gap: spacing.md, marginTop: spacing.lg },
  section: { marginTop: spacing.xxl },
  pillars: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  pillar: { flexBasis: '47%', flexGrow: 1, gap: spacing.sm },
  pillarIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: colors.primary50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  services: { gap: spacing.md },
  serviceRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  contact: { paddingVertical: spacing.xs },
  version: { marginTop: spacing.xxl },
});
