import { describe, it, expect } from "vitest";
import { assessFace } from "./faceQuality";
const d = (x: number, y: number, w: number, h: number, score = 0.9) => ({ boundingBox: { originX: x, originY: y, width: w, height: h }, categories: [{ score }] });
describe("assessFace", () => {
  it("accepts a good face", () => expect(assessFace([d(400, 200, 400, 400)], 1280, 720).ok).toBe(true));
  it("rejects none / multiple / low confidence", () => {
    expect(assessFace([], 1280, 720).hint).toBe("no-face");
    expect(assessFace([d(400, 200, 400, 400), d(0, 0, 100, 100)], 1280, 720).hint).toBe("multiple");
    expect(assessFace([d(400, 200, 400, 400, 0.5)], 1280, 720).hint).toBe("low-conf");
  });
  it("rejects small, edge and off-centre faces", () => {
    expect(assessFace([d(600, 300, 100, 100)], 1280, 720).hint).toBe("closer");
    expect(assessFace([d(5, 200, 400, 400)], 1280, 720).hint).toBe("edge");
    expect(assessFace([d(900, 200, 340, 340)], 1280, 720).hint).toBe("center");
  });
});
