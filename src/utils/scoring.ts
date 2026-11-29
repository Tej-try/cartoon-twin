/** Raw cosine similarity ×100, clamped. A similarity index, NOT a probability or calibrated percentage. */
export const displayScore = (raw: number) => Math.max(0, Math.min(100, Math.round(raw * 100)));
/** Relative share among the candidates (softmax over adjusted scores). Sums to 1; for bar visuals only. */
export function relativeShares(adjusted: number[], tau = 0.05) {
  const m = Math.max(...adjusted), e = adjusted.map((x) => Math.exp((x - m) / tau)), s = e.reduce((a, b) => a + b, 0);
  return e.map((x) => x / s);
}
