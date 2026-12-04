export const springTransition = {
  type: "spring",
  stiffness: 360,
  damping: 32,
  mass: 0.85,
};

export const smoothTransition = {
  duration: 0.24,
  ease: [0.22, 1, 0.36, 1],
};

export const overlayMotion = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
  transition: { duration: 0.18, ease: "easeOut" },
};

export const dialogMotion = {
  initial: { opacity: 0, y: 12, scale: 0.98 },
  animate: { opacity: 1, y: 0, scale: 1 },
  exit: { opacity: 0, y: 6, scale: 0.99 },
  transition: springTransition,
};
