export const springTransition = {
  type: "spring",
  stiffness: 150,
  damping: 26,
  mass: 1.15,
};

export const drawerTransition = {
  type: "spring",
  stiffness: 125,
  damping: 24,
  mass: 1.2,
};

export const smoothTransition = {
  duration: 0.62,
  ease: [0.16, 1, 0.3, 1],
};

export const overlayMotion = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
  transition: { duration: 0.48, ease: [0.4, 0, 0.2, 1] },
};

export const dialogMotion = {
  initial: { opacity: 0, y: 22, scale: 0.96 },
  animate: { opacity: 1, y: 0, scale: 1 },
  exit: { opacity: 0, y: 12, scale: 0.985 },
  transition: springTransition,
};
