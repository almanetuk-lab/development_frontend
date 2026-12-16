/**
 * Compatibility Pillar Weights utilities for AI Suggestions.
 * Keeps the three Spider Graph / Radar pillars summing to 100%.
 */

export const DEFAULT_PILLAR_WEIGHTS = {
  professional_alignment: 34,
  lifestyle_sync: 33,
  emotional_readiness: 33,
};

export const PILLAR_KEYS = [
  "professional_alignment",
  "lifestyle_sync",
  "emotional_readiness",
];

/**
 * Checks whether all three pillar weights match the default balanced split.
 */
export function arePillarWeightsDefault(weights) {
  if (!weights) return true;
  return PILLAR_KEYS.every(
    (key) => Number(weights[key]) === DEFAULT_PILLAR_WEIGHTS[key]
  );
}

/**
 * Adjusts `changedKey` to `nextValue` (clamped 0..100) and proportionally
 * rebalances the other two pillars so all three remain non-negative integers
 * summing to exactly 100.
 */
export function rebalancePillarWeights(weights, changedKey, nextValue) {
  const safeWeights = {
    professional_alignment: Number(weights?.professional_alignment ?? DEFAULT_PILLAR_WEIGHTS.professional_alignment),
    lifestyle_sync: Number(weights?.lifestyle_sync ?? DEFAULT_PILLAR_WEIGHTS.lifestyle_sync),
    emotional_readiness: Number(weights?.emotional_readiness ?? DEFAULT_PILLAR_WEIGHTS.emotional_readiness),
  };

  if (!PILLAR_KEYS.includes(changedKey)) return safeWeights;

  const parsed = Number(nextValue);
  const clamped = Number.isFinite(parsed)
    ? Math.max(0, Math.min(100, Math.round(parsed)))
    : safeWeights[changedKey];

  const remaining = 100 - clamped;
  const [otherA, otherB] = PILLAR_KEYS.filter((k) => k !== changedKey);
  const otherSum = safeWeights[otherA] + safeWeights[otherB];

  let nextA;
  let nextB;

  if (otherSum <= 0) {
    nextA = Math.floor(remaining / 2);
    nextB = remaining - nextA;
  } else {
    nextA = Math.round((safeWeights[otherA] / otherSum) * remaining);
    nextA = Math.max(0, Math.min(remaining, nextA));
    nextB = remaining - nextA;
  }

  return {
    ...safeWeights,
    [changedKey]: clamped,
    [otherA]: nextA,
    [otherB]: nextB,
  };
}

