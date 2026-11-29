import { describe, it, expect } from "vitest";
import { reducer, initialState, type Action, type State } from "./machine";
const run = (acts: Action[], s: State = initialState) => acts.reduce(reducer, s);
const frame = { id: "1", dataUrl: "", blob: new Blob(), t: 0, hash: "", box: { originX: 0, originY: 0, width: 1, height: 1 } };
const toCapture: Action[] = [{ type: "START" }, { type: "REQUEST_CAMERA" }, { type: "CAMERA_READY" }, { type: "FACE_FOUND" }, { type: "STABLE" }, { type: "COUNTDOWN_DONE" }];

describe("machine", () => {
  it("happy path reaches RESULTS", () => {
    const s = run([...toCapture, { type: "FRAME_ACCEPTED", frame }, { type: "CAPTURE_DONE" },
      { type: "ANALYSIS_DONE", result: { winner: "doraemon", scores: {} } }, { type: "REVEAL_DONE" }]);
    expect(s.phase).toBe("RESULTS"); expect(s.frames).toHaveLength(1); expect(s.result?.winner).toBe("doraemon");
  });
  it("ignores illegal actions", () => {
    expect(run([{ type: "STABLE" }]).phase).toBe("WELCOME");
    expect(run([{ type: "CAPTURE_DONE" }]).phase).toBe("WELCOME");
  });
  it("camera failure → error → retry", () => {
    const e = run([{ type: "START" }, { type: "REQUEST_CAMERA" }, { type: "CAMERA_FAILED", reason: "denied" }]);
    expect(e.phase).toBe("CAMERA_ERROR"); expect(e.cameraError).toBe("denied");
    const r = reducer(e, { type: "RETRY_CAMERA" }); expect(r.phase).toBe("CAMERA_STARTING"); expect(r.cameraError).toBeUndefined();
  });
  it("face lost in countdown returns to WAITING", () => {
    expect(run([...toCapture.slice(0, 4), { type: "STABLE" }, { type: "FACE_LOST" }]).phase).toBe("SCAN_WAITING");
  });
  it("frames only accepted while capturing; abort clears them", () => {
    expect(run([{ type: "FRAME_ACCEPTED", frame }]).frames).toHaveLength(0);
    expect(run([...toCapture, { type: "FRAME_ACCEPTED", frame }, { type: "CAPTURE_ABORTED" }]).frames).toHaveLength(0);
  });
  it("RESET clears frames/result", () => {
    const s = run([...toCapture, { type: "FRAME_ACCEPTED", frame }, { type: "CAPTURE_DONE" }, { type: "ANALYSIS_DONE", result: { winner: "x", scores: {} } }, { type: "RESET", streamAlive: true }]);
    expect(s).toEqual({ phase: "SCAN_WAITING", frames: [] });
    expect(reducer(s, { type: "RESET" }).phase).toBe("CAMERA_PERMISSION");
  });
});
