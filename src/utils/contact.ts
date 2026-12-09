import { Alert, Linking } from 'react-native';
import { CONTACT } from '../config/contact';

async function open(url: string, fallbackMessage: string) {
  try {
    await Linking.openURL(url);
  } catch {
    Alert.alert('Couldn’t open', fallbackMessage);
  }
}

export function callSupport() {
  return open(
    `tel:${CONTACT.phoneDial}`,
    `Please call us on ${CONTACT.phoneDisplay}.`,
  );
}

export function callHelpline() {
  return open(
    `tel:${CONTACT.helplineDial}`,
    `Please call our helpline on ${CONTACT.helplineDisplay}.`,
  );
}

export function whatsappSupport(message = 'Hi Care Your Home, I need help with') {
  return open(
    `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(message)}`,
    `Please message us on WhatsApp at ${CONTACT.phoneDisplay}.`,
  );
}

export function emailSupport(subject = 'Help with Care Your Home') {
  return open(
    `mailto:${CONTACT.email}?subject=${encodeURIComponent(subject)}`,
    `Please email us at ${CONTACT.email}.`,
  );
}
