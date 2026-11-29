export const dot = (a: Float32Array, b: Float32Array) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i] * b[i]; return s; };
export const norm = (a: Float32Array) => Math.sqrt(dot(a, a));
export const cosine = (a: Float32Array, b: Float32Array) => dot(a, b) / (norm(a) * norm(b));
export const l2normalize = (a: Float32Array) => { const n = norm(a) || 1; return a.map((x) => x / n) as Float32Array; };
export const mean = (a: number[]) => a.reduce((s, x) => s + x, 0) / a.length;
/** Drops the single highest and lowest value when there are ≥ 6 samples. */
export const trimmedMean = (a: number[]) => a.length >= 6 ? mean([...a].sort((x, y) => x - y).slice(1, -1)) : mean(a);
