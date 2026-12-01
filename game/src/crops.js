export function advance(crop, season, wet) {
  if (!wet || crop.withered) return 0;
  const previous = crop.stage;
  crop.stage = Math.min(4, crop.stage + (crop.loved === season ? 2 : 1));
  crop.dry = 0;
  return crop.stage - previous;
}
