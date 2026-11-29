import { describe, it, expect } from "vitest";
import { cosine, trimmedMean, l2normalize } from "./cosineSimilarity";
import { rank, selfTest } from "../services/similarityService";
import PRECOMPUTED from "../data/referenceEmbeddings.json";

const v = (...a: number[]) => l2normalize(Float32Array.from(a));
describe("cosine", () => {
  it("basics", () => {
    expect(cosine(v(1, 0), v(1, 0))).toBeCloseTo(1);
    expect(cosine(v(1, 0), v(0, 1))).toBeCloseTo(0);
    expect(cosine(v(1, 0), v(-1, 0))).toBeCloseTo(-1);
  });
  it("trimmedMean drops extremes at ≥6", () => {
    expect(trimmedMean([0, 1, 1, 1, 1, 100])).toBe(1);
    expect(trimmedMean([1, 2, 3])).toBe(2);
  });
});

const refs = {
  a: [v(1, 0, 0), v(0.9, 0.1, 0), v(0.95, 0, 0.05)],
  b: [v(0, 1, 0), v(0.1, 0.9, 0), v(0, 0.95, 0.05)],
  c: [v(0, 0, 1), v(0, 0.1, 0.9), v(0.05, 0, 0.95)],
};

describe("rank", () => {
  it("picks nearest character", () => expect(rank([v(0.9, 0.2, 0)], refs)[0].id).toBe("a"));
  it("baseline can flip the winner", () => {
    const q = v(1, 1.05, 0);
    expect(rank([q], refs)[0].id).toBe("b");
    expect(rank([q], refs, { b: 0.2 })[0].id).toBe("a");
  });
  it("selfTest is perfect on separable data", () => expect(selfTest(refs).accuracy).toBe(1));
  it("validates shipped precomputed character embeddings", () => {
    const floatRefs: Record<string, Float32Array[]> = {};
    for (const [k, arrs] of Object.entries(PRECOMPUTED as Record<string, number[][]>)) {
      floatRefs[k] = arrs.map((arr) => Float32Array.from(arr));
    }
    const res = selfTest(floatRefs);
    expect(res.total).toBe(25);
    expect(res.accuracy).toBeGreaterThan(0.5);
  });
});
