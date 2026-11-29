import { describe, it, expect } from "vitest";
import { dHash, hamming, laplacianVar } from "./imageProcessing";
describe("imageProcessing", () => {
  it("hamming + dHash", () => {
    const ramp = Float32Array.from({ length: 72 }, (_, i) => (i % 9) * 10);
    const rev = Float32Array.from({ length: 72 }, (_, i) => 90 - (i % 9) * 10);
    expect(dHash(ramp)).toHaveLength(64);
    expect(hamming(dHash(ramp), dHash(ramp))).toBe(0);
    expect(hamming(dHash(ramp), dHash(rev))).toBe(64);
  });
  it("laplacianVar: flat < noisy", () => {
    const flat = new Float32Array(64 * 64).fill(100);
    const noisy = Float32Array.from({ length: 64 * 64 }, (_, i) => (i * 7919) % 255);
    expect(laplacianVar(flat, 64, 64)).toBe(0);
    expect(laplacianVar(noisy, 64, 64)).toBeGreaterThan(100);
  });
});
