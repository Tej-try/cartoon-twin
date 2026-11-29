import { useEffect, useRef, useState, type Dispatch, type RefObject } from "react";
import { detect } from "../services/faceDetectionService";
import { assessFace, type Hint } from "../utils/faceQuality";
import type { Action, Box, Phase } from "../state/machine";

const STEP = 66, STABLE_MS = 800, LOST_MS = 400, FOUND_MS = 200, DRIFT = 0.04;

/** ~15fps detection loop. Results live in refs; React state changes only when the hint changes. */
export function useFaceDetection(video: RefObject<HTMLVideoElement | null>, active: boolean, phase: Phase, dispatch: Dispatch<Action>) {
  const phaseRef = useRef(phase); phaseRef.current = phase;
  const boxRef = useRef<Box | null>(null); // latest accepted face box (used by capture in Phase 4)
  const [hint, setHint] = useState<Hint>("none");

  useEffect(() => {
    const v = video.current; if (!active || !v) return;
    let stop = false, last = 0, goodSince = 0, lostSince = 0, h = 0, lastHint: Hint = "none";
    let anchor: { cx: number; cy: number; t: number } | null = null;
    const useRVFC = "requestVideoFrameCallback" in v;
    const schedule = () => { h = useRVFC ? (v as any).requestVideoFrameCallback(tick) : requestAnimationFrame(tick); };

    const tick = (now: number) => {
      if (stop) return; schedule();
      if (now - last < STEP || v.readyState < 2) return; last = now;
      const q = assessFace(detect(v, performance.now()) as any, v.videoWidth, v.videoHeight);
      boxRef.current = q.ok ? q.box! : null;
      if (q.hint !== lastHint) setHint((lastHint = q.hint));
      const p = phaseRef.current;
      if (q.ok) {
        lostSince = 0; goodSince ||= now;
        if (p === "SCAN_WAITING" && now - goodSince >= FOUND_MS) dispatch({ type: "FACE_FOUND" });
        if (p === "SCAN_FACE_DETECTED") {
          const b = q.box!, cx = (b.originX + b.width / 2) / v.videoWidth, cy = (b.originY + b.height / 2) / v.videoHeight;
          if (!anchor || Math.abs(cx - anchor.cx) > DRIFT || Math.abs(cy - anchor.cy) > DRIFT) anchor = { cx, cy, t: now };
          else if (now - anchor.t >= STABLE_MS) { anchor = null; dispatch({ type: "STABLE" }); }
        }
      } else {
        goodSince = 0; anchor = null; lostSince ||= now;
        if (now - lostSince >= LOST_MS && (p === "SCAN_FACE_DETECTED" || p === "SCAN_COUNTDOWN")) dispatch({ type: "FACE_LOST" });
      }
    };
    schedule();
    return () => { stop = true; useRVFC ? (v as any).cancelVideoFrameCallback(h) : cancelAnimationFrame(h); };
  }, [active, video, dispatch]);

  return { hint, boxRef };
}
