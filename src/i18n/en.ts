import type { Dictionary } from './ko';

export const en: Dictionary = {
  brand: {
    name: 'Chopstick Duty',
    tagline: 'Train proper chopstick form with your webcam',
  },
  nav: {
    home: 'Home',
    tutorial: 'Tutorial',
    practice: 'Live coach',
  },
  home: {
    eyebrow: 'CHOPSTICK COACH',
    titleA: 'Better chopstick form,',
    titleB: 'one hand at a time.',
    body: 'Old habits can be re-learned. Walk through five short grip steps, then stand in front of your webcam to get live, frame-by-frame feedback.',
    primary: 'Start tutorial',
    secondary: 'Skip to live coach',
    bullet1: 'Five-step grip guide',
    bullet1d: 'Each finger gets its own job — clear, gentle reps',
    bullet2: 'Real-time form analysis',
    bullet2d: 'MediaPipe Hands tracks 21 joints to flag what looks off',
    bullet3: 'Runs in your browser',
    bullet3d: 'Camera frames never leave your device',
  },
  tutorial: {
    title: 'Five steps to a clean grip',
    subtitle: 'Take it slow — back up a step if anything feels stuck.',
    step: 'Step',
    next: 'Next step',
    prev: 'Back',
    finish: 'Go to live coach',
    of: '/',
    steps: [
      {
        title: 'Anchor the lower stick',
        body: 'Rest one stick on the last joint of your ring finger and pin it gently with the base of your thumb. This stick stays still the whole time.',
        tip: 'Think of the lower stick as a “rest”. It should not move when your fingers extend or curl.',
      },
      {
        title: 'Hold the upper stick',
        body: 'Pinch the upper stick the way you hold a pencil — thumb pad, side of the index, and tip of the middle finger form three points of contact.',
        tip: 'Don’t poke with the tip of your thumb. Use the inside pad so the stick stays steady.',
      },
      {
        title: 'Align the tips',
        body: 'Leave about a centimeter of clearance and keep both tips parallel. If they cross like an X, your grip is twisted.',
        tip: 'Tap the tips lightly on the table to let them settle into alignment.',
      },
      {
        title: 'Move only index + middle',
        body: 'Keep the thumb, ring, and pinky still. Only the index and middle fingers lift the upper stick. Wrist and elbow stay quiet.',
        tip: 'If the lower stick wobbles, your ring and pinky uncurled — coil them back in.',
      },
      {
        title: 'Practice opening and closing',
        body: 'Open and close in clean, steady reps. Accuracy at the tip beats speed every time.',
        tip: 'Once it feels stable, try picking up a small bean or scrap of paper.',
      },
    ],
  },
  practice: {
    title: 'Live form coach',
    subtitle: 'Turn on the camera and show one hand. Palm toward the camera reads best.',
    enable: 'Start camera',
    stop: 'Stop',
    score: 'Form score',
    detecting: 'Looking for a hand…',
    noHand: 'No hand detected',
    instructions: 'We need camera access. Frames are processed locally on your device — nothing is uploaded.',
    needCam: 'Camera unavailable',
    feedbackTitle: 'Checklist',
    legend: {
      ok: 'Good',
      warn: 'Adjust',
      pending: 'Waiting',
    },
    checks: {
      indexExtended: {
        ok: 'Index extends naturally',
        warn: 'Index is too curled — extend it a bit more',
        label: 'Index extension',
      },
      middleAligned: {
        ok: 'Middle finger is supporting the upper stick',
        warn: 'Middle finger is too far from / too tight against the index',
        label: 'Middle alignment',
      },
      ringPinkyCurled: {
        ok: 'Ring and pinky are coiled in',
        warn: 'Coil the ring and pinky to form a rest',
        label: 'Ring + pinky curl',
      },
      thumbAnchor: {
        ok: 'Thumb is supporting from the inside pad',
        warn: 'Don’t poke with the thumb tip — use the pad',
        label: 'Thumb anchor',
      },
      handStable: {
        ok: 'Hand is steady',
        warn: 'Hand is shaking — move closer and slow down',
        label: 'Hand stability',
      },
    },
    capture: {
      title: 'Live preview',
      mirror: 'Mirror',
    },
  },
  footer: 'Video is analyzed only inside your browser. Nothing is sent to a server.',
  lang: {
    ko: '한국어',
    en: 'English',
  },
};
