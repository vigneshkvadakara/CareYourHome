import {
  Car,
  ClipboardCheck,
  Droplets,
  HeartHandshake,
  MessageSquarePlus,
  Sparkles,
  Zap,
  type LucideIcon,
} from 'lucide-react-native';
import type { TintKey } from '../theme';
import type { ServiceId } from '../types/models';

export interface SubService {
  id: string;
  name: string;
  description: string;
  duration?: string;
}

/** A single-choice chip question shown on booking step 1. */
export interface ServiceQuestion {
  id: string;
  label: string;
  options: string[];
  /** Limit the question to these sub-services. */
  appliesTo?: string[];
}

export interface ServiceCategory {
  id: ServiceId;
  name: string;
  shortDescription: string;
  description: string;
  icon: LucideIcon;
  tint: TintKey;
  subServices: SubService[];
  questions: ServiceQuestion[];
  highlights: string[];
  howItWorks: { title: string; description: string }[];
  faqs: { question: string; answer: string }[];
  /** Other Services uses a free-form request instead of the booking flow. */
  bookable: boolean;
}

const propertyType: ServiceQuestion = {
  id: 'propertyType',
  label: 'Property type',
  options: ['Apartment', 'Independent house', 'Villa'],
};

const defaultSteps = [
  {
    title: 'Book in a few taps',
    description: 'Choose the service, a date and time that suits you, and your address.',
  },
  {
    title: 'We assign a verified pro',
    description: 'A trained, background-checked professional is assigned and shared with you.',
  },
  {
    title: 'Relax, it’s taken care of',
    description: 'Track the visit in the app and rate the service once it’s done.',
  },
];

export const SERVICES: ServiceCategory[] = [
  {
    id: 'cleaning',
    name: 'Home Cleaning',
    shortDescription: 'Spotless homes, every single visit',
    description:
      'Trained, background-verified cleaners who treat your home like their own — from regular upkeep to a thorough top-to-bottom deep clean.',
    icon: Sparkles,
    tint: 'green',
    subServices: [
      {
        id: 'general',
        name: 'General home cleaning',
        description: 'Dusting, sweeping, mopping and tidying of all rooms.',
        duration: '2–3 hrs',
      },
      {
        id: 'deep',
        name: 'Deep cleaning',
        description: 'Corners, fans, windows, fixtures and furniture — the full works.',
        duration: '5–7 hrs',
      },
      {
        id: 'kitchen',
        name: 'Kitchen cleaning',
        description: 'Degreasing of slab, stove, chimney exterior, cabinets and sink.',
        duration: '2–3 hrs',
      },
      {
        id: 'bathroom',
        name: 'Bathroom cleaning',
        description: 'Descaling of tiles, fittings, toilet and mirrors with safe disinfectants.',
        duration: '1–2 hrs',
      },
      {
        id: 'recurring',
        name: 'Scheduled / recurring cleaning',
        description: 'Fixed weekly or fortnightly visits, ideally with the same trusted cleaner.',
        duration: '2–3 hrs per visit',
      },
    ],
    questions: [
      propertyType,
      {
        id: 'size',
        label: 'Home size',
        options: ['1 BHK', '2 BHK', '3 BHK', '4+ BHK'],
      },
      {
        id: 'frequency',
        label: 'How often?',
        options: ['Weekly', 'Every 2 weeks', 'Monthly'],
        appliesTo: ['recurring'],
      },
    ],
    highlights: [
      'Eco-friendly, family-safe supplies',
      'Trained and background-verified cleaners',
      'Re-clean if you’re not happy',
    ],
    howItWorks: defaultSteps,
    faqs: [
      {
        question: 'Do I need to provide cleaning supplies?',
        answer:
          'No. Our team brings all equipment and eco-friendly supplies. If you prefer specific products, mention it in your special instructions.',
      },
      {
        question: 'Can I get the same cleaner every time?',
        answer:
          'For recurring cleaning we try to send the same cleaner whenever possible so they get to know your home.',
      },
    ],
    bookable: true,
  },
  {
    id: 'inspection',
    name: 'Home Inspection',
    shortDescription: 'Know your home’s health, inside out',
    description:
      'Detailed checks by experienced inspectors with a clear, photo-rich report — ideal when you live away from your property or before a move.',
    icon: ClipboardCheck,
    tint: 'sky',
    subServices: [
      {
        id: 'property',
        name: 'Property inspection',
        description: 'Walls, roof, seepage, doors, windows and overall condition.',
        duration: '2–3 hrs',
      },
      {
        id: 'electrical',
        name: 'Electrical inspection',
        description: 'Wiring, earthing, distribution board, switches and safety checks.',
        duration: '1–2 hrs',
      },
      {
        id: 'plumbing',
        name: 'Plumbing inspection',
        description: 'Leaks, water pressure, taps, pipes and drainage.',
        duration: '1–2 hrs',
      },
      {
        id: 'appliance',
        name: 'Appliance inspection',
        description: 'Performance and safety check of major home appliances.',
        duration: '1–2 hrs',
      },
      {
        id: 'report',
        name: 'Full inspection with report',
        description: 'All checks with a detailed digital report, photos and recommendations.',
        duration: '4–5 hrs',
      },
    ],
    questions: [
      propertyType,
      {
        id: 'occupancy',
        label: 'Is the property occupied?',
        options: ['Occupied', 'Vacant / locked'],
      },
    ],
    highlights: [
      'Photo report shared in the app',
      'Clear, prioritised recommendations',
      'Perfect for homes you can’t visit often',
    ],
    howItWorks: defaultSteps,
    faqs: [
      {
        question: 'Will I get a written report?',
        answer:
          'Yes. After every inspection we share a digital report with photos, findings and recommended fixes.',
      },
      {
        question: 'Can you inspect a locked house while I’m abroad?',
        answer:
          'Absolutely. Let us know who holds the keys in your special instructions and we’ll coordinate with them.',
      },
    ],
    bookable: true,
  },
  {
    id: 'parents',
    name: 'Parents Caring',
    shortDescription: 'Caring visits for your loved ones',
    description:
      'Compassionate caretakers who visit your parents, help around the house and keep you updated — so you have peace of mind wherever you are.',
    icon: HeartHandshake,
    tint: 'rose',
    subServices: [
      {
        id: 'elderly',
        name: 'Assistance for elderly parents',
        description: 'Help with daily tasks, medicine reminders and companionship.',
      },
      {
        id: 'visits',
        name: 'Regular home visits',
        description: 'Scheduled visits to check in and spend time with your parents.',
      },
      {
        id: 'household',
        name: 'Essential household assistance',
        description: 'Groceries, bill payments, errands and repair coordination.',
      },
      {
        id: 'wellbeing',
        name: 'Well-being checks',
        description: 'Friendly check-ins with an update shared with the family.',
      },
      {
        id: 'away',
        name: 'Support when family is away',
        description: 'Extra care and on-call support while you travel or live abroad.',
      },
    ],
    questions: [
      {
        id: 'people',
        label: 'Who needs care?',
        options: ['1 person', '2 people'],
      },
      {
        id: 'visitLength',
        label: 'Visit length',
        options: ['1 hour', '2 hours', 'Half day'],
      },
    ],
    highlights: [
      'Kind, background-verified caretakers',
      'Visit updates shared with family',
      'Same caretaker for familiarity',
    ],
    howItWorks: [
      {
        title: 'Tell us about your parents',
        description: 'Share their routine, needs and anything we should know.',
      },
      {
        title: 'Meet their caretaker',
        description: 'A verified caretaker is assigned and introduced to you and your parents.',
      },
      {
        title: 'Stay in the loop',
        description: 'Get updates after every visit, wherever you are.',
      },
    ],
    faqs: [
      {
        question: 'Is this medical care?',
        answer:
          'Our caretakers provide companionship and household assistance, not medical treatment. We can help coordinate doctor visits.',
      },
      {
        question: 'Will I be updated after visits?',
        answer:
          'Yes. You receive an update after each visit, and you can call our team any time.',
      },
    ],
    bookable: true,
  },
  {
    id: 'electrical',
    name: 'Electrical Services',
    shortDescription: 'Safe fixes by qualified electricians',
    description:
      'Qualified electricians for repairs, installations and troubleshooting — done safely, neatly and on time.',
    icon: Zap,
    tint: 'amber',
    subServices: [
      {
        id: 'repairs',
        name: 'Electrical repairs',
        description: 'Fix faulty wiring, tripping, sparking points and more.',
      },
      {
        id: 'switch',
        name: 'Switch / socket replacement',
        description: 'Replace damaged or loose switches, sockets and boards.',
      },
      {
        id: 'lighting',
        name: 'Lighting installation',
        description: 'Install lights, fans, chandeliers and fixtures.',
      },
      {
        id: 'troubleshooting',
        name: 'Electrical troubleshooting',
        description: 'Find and fix the cause of power issues.',
      },
      {
        id: 'maintenance',
        name: 'General electrical maintenance',
        description: 'Routine safety checks and preventive maintenance.',
      },
    ],
    questions: [
      {
        id: 'items',
        label: 'How many items or points?',
        options: ['1–2', '3–5', '6 or more'],
      },
    ],
    highlights: [
      'Qualified, experienced electricians',
      'Genuine spare parts',
      '30-day service warranty',
    ],
    howItWorks: defaultSteps,
    faqs: [
      {
        question: 'Are spare parts included?',
        answer:
          'Labour is covered by your plan. Spare parts, if needed, are charged at actuals after your approval.',
      },
    ],
    bookable: true,
  },
  {
    id: 'pumping',
    name: 'Pumping Service',
    shortDescription: 'Water pumps and tanks, sorted',
    description:
      'Reliable help with water pumping, tanks and pumps — inspection, maintenance and repair so your water supply never stops.',
    icon: Droplets,
    tint: 'teal',
    subServices: [
      {
        id: 'water',
        name: 'Water pumping assistance',
        description: 'Help with pumping water to overhead tanks and sumps.',
      },
      {
        id: 'tank',
        name: 'Tank-related services',
        description: 'Tank cleaning, level checks and overflow fixes.',
      },
      {
        id: 'inspection',
        name: 'Pump inspection',
        description: 'Check pump health, wiring, pressure and noise.',
      },
      {
        id: 'repair',
        name: 'Pump maintenance & repair',
        description: 'Servicing and repair of motor and submersible pumps.',
      },
    ],
    questions: [
      {
        id: 'tankType',
        label: 'Tank type',
        options: ['Overhead tank', 'Sump', 'Both'],
      },
      {
        id: 'pumpType',
        label: 'Pump type',
        options: ['Motor pump', 'Submersible', 'Not sure'],
      },
    ],
    highlights: [
      'Experienced pump technicians',
      'Tank cleaning with safe methods',
      'Preventive maintenance reminders',
    ],
    howItWorks: defaultSteps,
    faqs: [
      {
        question: 'How often should a water tank be cleaned?',
        answer: 'We recommend cleaning water tanks every 3 to 6 months.',
      },
    ],
    bookable: true,
  },
  {
    id: 'travel',
    name: 'Travelling Service',
    shortDescription: 'Trusted rides and travel help',
    description:
      'Safe, punctual pickup and drop assistance for you and your family — airport runs, hospital visits and more, with verified drivers.',
    icon: Car,
    tint: 'violet',
    subServices: [
      {
        id: 'assistance',
        name: 'Travel assistance',
        description: 'Help planning and managing local travel.',
      },
      {
        id: 'pickup',
        name: 'Pickup / drop assistance',
        description: 'Airport, railway station, hospital or local pickups and drops.',
      },
      {
        id: 'family',
        name: 'Support for family members',
        description: 'Escort and assistance for parents or children travelling.',
      },
      {
        id: 'other',
        name: 'Other transportation needs',
        description: 'Tell us about any other transport requirement.',
      },
    ],
    questions: [
      {
        id: 'passengers',
        label: 'Passengers',
        options: ['1', '2', '3–4', '5+'],
      },
      {
        id: 'tripType',
        label: 'Trip type',
        options: ['One way', 'Round trip'],
      },
    ],
    highlights: [
      'Verified, courteous drivers',
      'Door-to-door assistance for elders',
      'Live updates for family',
    ],
    howItWorks: defaultSteps,
    faqs: [
      {
        question: 'Can someone accompany my parents?',
        answer:
          'Yes. Choose “Support for family members” and our team member will escort them through the journey.',
      },
    ],
    bookable: true,
  },
  {
    id: 'other',
    name: 'Other Services',
    shortDescription: 'Need something else? Just tell us',
    description:
      'Can’t find what you need? Describe your requirement and our team will call you back with the right help.',
    icon: MessageSquarePlus,
    tint: 'slate',
    subServices: [],
    questions: [],
    highlights: [
      'Personal call-back from our team',
      'Help for almost any home need',
      'Clear quote before we start',
    ],
    howItWorks: [
      {
        title: 'Describe your need',
        description: 'Tell us what you need in your own words.',
      },
      {
        title: 'We call you back',
        description: 'Our team calls to understand the details and share a quote.',
      },
      {
        title: 'We take care of it',
        description: 'Once you approve, we schedule and track the work for you.',
      },
    ],
    faqs: [],
    bookable: false,
  },
];

export function getService(id: ServiceId): ServiceCategory {
  const service = SERVICES.find(s => s.id === id);
  if (!service) {
    throw new Error(`Unknown service: ${id}`);
  }
  return service;
}

export function getSubService(
  serviceId: ServiceId,
  subServiceId?: string,
): SubService | undefined {
  return getService(serviceId).subServices.find(s => s.id === subServiceId);
}

/** Questions relevant to the chosen sub-service. */
export function questionsFor(
  service: ServiceCategory,
  subServiceId?: string,
): ServiceQuestion[] {
  return service.questions.filter(
    q => !q.appliesTo || (subServiceId && q.appliesTo.includes(subServiceId)),
  );
}
