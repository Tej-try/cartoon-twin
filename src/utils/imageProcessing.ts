export const toGray = (d: Uint8ClampedArray) => {
  const g = new Float32Array(d.length / 4);
  for (let i = 0; i < g.length; i++) g[i] = 0.299 * d[i * 4] + 0.587 * d[i * 4 + 1] + 0.114 * d[i * 4 + 2];
  return g;
};
/** 64-bit difference hash from a 9×8 grayscale image → string of 0/1 */
export function dHash(g: Float32Array): string {
  let s = "";
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) s += g[y * 9 + x] > g[y * 9 + x + 1] ? "1" : "0";
  return s;
}
export const hamming = (a: string, b: string) => { let n = 0; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) n++; return n; };
/** Variance of the Laplacian: low = blurry. */
export function laplacianVar(g: Float32Array, w: number, h: number) {
  const v: number[] = [];
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const i = y * w + x; v.push(4 * g[i] - g[i - 1] - g[i + 1] - g[i - w] - g[i + w]);
  }
  const m = v.reduce((a, b) => a + b, 0) / v.length;
  return v.reduce((a, b) => a + (b - m) ** 2, 0) / v.length;
}
