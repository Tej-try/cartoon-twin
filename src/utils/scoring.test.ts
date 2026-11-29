import { describe, it, expect } from "vitest";
import { displayScore, relativeShares } from "./scoring";
describe("scoring", () => {
  it("displayScore clamps and rounds", () => { expect(displayScore(0.894)).toBe(89); expect(displayScore(-0.2)).toBe(0); expect(displayScore(1.3)).toBe(100); });
  it("relativeShares sums to 1 and keeps order", () => {
    const s = relativeShares([0.5, 0.4, 0.45]);
    expect(s.reduce((a, b) => a + b, 0)).toBeCloseTo(1); expect(s[0]).toBeGreaterThan(s[2]); expect(s[2]).toBeGreaterThan(s[1]);
  });
});
