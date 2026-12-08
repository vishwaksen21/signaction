import type { Transition } from 'framer-motion';

/** Motion presets for the design system. Pair with <MotionConfig reducedMotion="user">. */
export const spring: Transition = { type: 'spring', stiffness: 500, damping: 40, mass: 1 };
export const springGentle: Transition = { type: 'spring', stiffness: 300, damping: 34, mass: 1 };
export const fade: Transition = { duration: 0.18, ease: [0.23, 1, 0.32, 1] };
