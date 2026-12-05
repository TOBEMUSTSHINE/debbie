export const bounceTransition = {
  type: "spring" as const,
  stiffness: 400,
  damping: 12,
  mass: 0.8,
};

export const softSpring = {
  type: "spring" as const,
  duration: 1,
  bounce: 0.35,
};

export const fadeUp = {
  initial: { y: 24, opacity: 0 },
  whileInView: { y: 0, opacity: 1 },
  viewport: { once: true, amount: 0.2 },
};
