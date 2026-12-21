/** True when the person asked their system for less motion. */
export const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
