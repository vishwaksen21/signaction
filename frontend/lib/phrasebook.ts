/**
 * Ready-made sentences for common situations.
 *
 * Worded so most words have a recorded sign (e.g. "Call a doctor", not "I need a doctor"):
 * words without one, like DOCTOR or POLICE, are fingerspelled, so they are kept to the
 * phrases that can't do without them.
 */

/** Shown on the Emergency screen: played on the device straight away, no internet needed. */
export const EMERGENCY_PHRASES = [
  'Help me',
  'I am deaf',
  'This is an emergency',
  'Call an ambulance',
  'Call the police',
  'Call a doctor',
  'An accident happened',
  'I have an injury',
];

export const PHRASEBOOK: { id: string; label: string; phrases: string[] }[] = [
  {
    id: 'everyday',
    label: 'Everyday',
    phrases: [
      'Hello, my name is',
      'What is your name?',
      'Nice to meet you',
      'How are you?',
      'Thank you',
      'Excuse me',
      'I understand',
      'I do not understand',
      'Can you help me?',
      'Good morning',
      'Good night',
      'Bye',
    ],
  },
  {
    id: 'emergency',
    label: 'Emergency',
    phrases: [...EMERGENCY_PHRASES, 'I cannot hear', 'I am afraid', 'Call my mother', 'Where is the way out?'],
  },
  {
    id: 'hospital',
    label: 'Hospital',
    phrases: [
      'I am in pain',
      'Where is the pain?',
      'I have a headache',
      'I have an allergy',
      'I have a cold',
      'I lost blood',
      'Call the nurse',
      'Where is the bathroom?',
    ],
  },
  {
    id: 'travel',
    label: 'Travel',
    phrases: [
      'Where is the bus?',
      'Is this the bus to the city?',
      'Stop here',
      'Wait here',
      'I am lost',
      'Where is the hotel?',
      'I am late',
      'Is it safe?',
    ],
  },
  {
    id: 'shop',
    label: 'Shop & food',
    phrases: ['This is expensive', 'Can I pay?', 'Do you have a bag?', 'Where is my bag?', 'I am hungry', 'What time is it?'],
  },
];
