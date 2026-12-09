import {
  Headset,
  Mail,
  MessageCircle,
  Phone,
  type LucideIcon,
} from 'lucide-react-native';
import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { errorMessage } from '../../api/client';
import { createTicket } from '../../api/support';
import {
  AccordionItem,
  AppText,
  Button,
  Card,
  Chip,
  ChipGroup,
  EmergencyCard,
  Header,
  IconBadgeArt,
  PressableScale,
  Screen,
  SectionHeader,
  TextField,
} from '../../components';
import { CONTACT } from '../../config/contact';
import type { RootScreenProps } from '../../navigation/types';
import { useToast } from '../../store/ToastProvider';
import { colors, radii, spacing } from '../../theme';
import { callSupport, emailSupport, whatsappSupport } from '../../utils/contact';

const TOPICS = ['Booking issue', 'Membership & payment', 'Feedback', 'Something else'];

const FAQS = [
  {
    q: 'How do I reschedule or cancel a visit?',
    a: 'Open the booking from the Bookings tab and choose Reschedule or Cancel. It’s free up to 4 hours before your visit.',
  },
  {
    q: 'Are your professionals verified?',
    a: 'Yes. Every professional is identity-verified, background-checked and trained before their first visit.',
  },
  {
    q: 'How does payment work?',
    a: 'There’s no payment in the app. After you request a membership, our team calls you to complete payment securely and activate your plan.',
  },
  {
    q: 'Can I book for my parents’ home in another city?',
    a: 'Yes. Save their address with an on-site contact and choose it when you book. We’ll keep you updated after every visit.',
  },
];

function ContactTile({
  icon: Icon,
  title,
  subtitle,
  onPress,
}: {
  icon: LucideIcon;
  title: string;
  subtitle: string;
  onPress: () => void;
}) {
  return (
    <PressableScale
      onPress={onPress}
      accessibilityLabel={`${title}, ${subtitle}`}
      style={styles.tile}
    >
      <View style={styles.tileIcon}>
        <Icon size={22} color={colors.primaryText} />
      </View>
      <AppText variant="bodyStrong" align="center">
        {title}
      </AppText>
      <AppText variant="caption" align="center" color={colors.textSecondary} numberOfLines={2}>
        {subtitle}
      </AppText>
    </PressableScale>
  );
}

export function SupportScreen(_props: RootScreenProps<'Support'>) {
  const { showToast } = useToast();
  const [topic, setTopic] = useState(TOPICS[0]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string>();
  const [sending, setSending] = useState(false);

  const submit = async () => {
    if (message.trim().length < 10) {
      setError('Please tell us a little more so we can help.');
      return;
    }
    setSending(true);
    setError(undefined);
    try {
      await createTicket(topic, message);
      setMessage('');
      showToast('Thanks! Our team will get back to you within 24 hours.');
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setSending(false);
    }
  };

  return (
    <Screen keyboard header={<Header title="Help & support" />}>
      <View style={styles.hero}>
        <IconBadgeArt icon={Headset} size={104} />
        <AppText variant="h1" align="center">
          How can we help?
        </AppText>
        <AppText variant="body" align="center" color={colors.textSecondary}>
          {`Real people, ready to help · ${CONTACT.hours}`}
        </AppText>
      </View>

      <View style={styles.tiles}>
        <ContactTile icon={Phone} title="Call us" subtitle={CONTACT.phoneDisplay} onPress={callSupport} />
        <ContactTile
          icon={MessageCircle}
          title="WhatsApp"
          subtitle="Chat with us"
          onPress={() => whatsappSupport()}
        />
        <ContactTile icon={Mail} title="Email" subtitle="Reply in 24h" onPress={() => emailSupport()} />
      </View>

      <View style={styles.section}>
        <EmergencyCard />
      </View>

      <SectionHeader title="Common questions" style={styles.section} />
      <Card padded={false}>
        {FAQS.map((faq, i) => (
          <AccordionItem key={faq.q} title={faq.q} last={i === FAQS.length - 1}>
            <AppText variant="small" color={colors.textSecondary}>
              {faq.a}
            </AppText>
          </AccordionItem>
        ))}
      </Card>

      <SectionHeader title="Send us a message" style={styles.section} />
      <Card style={styles.form}>
        <ChipGroup>
          {TOPICS.map(t => (
            <Chip key={t} label={t} selected={topic === t} onPress={() => setTopic(t)} />
          ))}
        </ChipGroup>
        <TextField
          label="Your message"
          value={message}
          onChangeText={text => {
            setMessage(text);
            setError(undefined);
          }}
          multiline
          placeholder="Tell us what you need help with"
          error={error}
          containerStyle={styles.field}
          maxLength={800}
        />
        <Button title="Send message" onPress={submit} loading={sending} size="md" />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', gap: spacing.sm, marginBottom: spacing.xl },
  tiles: { flexDirection: 'row', gap: spacing.md },
  tile: {
    flex: 1,
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  tileIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.primary50,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  section: { marginTop: spacing.xxl },
  form: { gap: spacing.lg },
  field: { marginBottom: 0 },
});
