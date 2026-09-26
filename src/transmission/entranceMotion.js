const smooth = value => {
  const t = Math.max(0, Math.min(1, value));
  return t * t * (3 - 2 * t);
};

// Outline first, then a traveling studio light reveals the opening glass.
export function lightRevealPose(progress) {
  return {
    lift: smooth((progress - .08) / .74),
    light: smooth((progress - .22) / .68),
    sweep: smooth((progress - .12) / .88),
  };
}
