import { useEffect, useRef, useState, type Dispatch, type RefObject } from "react";
import { captureFace } from "../services/captureService";
import { hamming } from "../utils/imageProcessing";
import type { Action, Box, CapturedFrame, Phase } from "../state/machine";

export const MIN = 5, MAX = 8, SCAN_MS = 2600, TIMEOUT = 8000, STEP = 350, LOST_MS = 600;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Orchestrates the 3-2-1 countdown and the 5–8 frame capture loop. */
export function useScanner(phase: Phase, dispatch: Dispatch<Action>, video: RefObject<HTMLVideoElement | null>, boxRef: RefObject<Box | null>) {
  const [count, setCount] = useState(3);
  const [flash, setFlash] = useState(0);
  const [notice, setNotice] = useState("");
  const urls = useRef<string[]>([]);
  const scanSessionId = useRef(crypto.randomUUID());
  const revokeAll = () => { urls.current.forEach(URL.revokeObjectURL); urls.current = []; };

  useEffect(() => revokeAll, []);
  useEffect(() => { if (phase === "SCAN_WAITING") revokeAll(); }, [phase]);

  useEffect(() => {
    if (phase !== "SCAN_COUNTDOWN") return;
    setNotice(""); setCount(3); let n = 3;
    scanSessionId.current = crypto.randomUUID(); // Fresh session ID for this scan
    const id = setInterval(() => { n--; if (n <= 0) { clearInterval(id); dispatch({ type: "COUNTDOWN_DONE" }); } else setCount(n); }, 1000);
    return () => clearInterval(id);
  }, [phase, dispatch]);

  useEffect(() => {
    if (phase !== "SCAN_CAPTURING") return;
    let stop = false; revokeAll();
    const abort = () => { revokeAll(); setNotice("Let's try once more! Keep your face in the frame 💗"); dispatch({ type: "CAPTURE_ABORTED" }); };
    (async () => {
      const t0 = performance.now(), hashes: string[] = []; let missSince = 0, lastT = -1;
      while (!stop) {
        const el = performance.now() - t0;
        if (hashes.length >= MAX || (el >= SCAN_MS && hashes.length >= MIN)) return dispatch({ type: "CAPTURE_DONE" });
        if (el >= TIMEOUT) return abort();
        const box = boxRef.current, v = video.current;
        if (!box || !v) {
          missSince ||= performance.now();
          if (performance.now() - missSince > LOST_MS) return abort();
        } else {
          missSince = 0;
          if (v.currentTime !== lastT) { // never re-capture the same video frame
            lastT = v.currentTime;
            const shot = await captureFace(v, box);
            const dup = hashes.some((h) => hamming(h, shot.hash) === 0);
            if (!stop && shot.sharp && !dup) {
              hashes.push(shot.hash);
              const frameIndex = hashes.length;
              const frame: CapturedFrame = {
                id: crypto.randomUUID(),
                blob: shot.blob,
                dataUrl: URL.createObjectURL(shot.blob),
                t: performance.now(),
                hash: shot.hash,
                box: shot.box,
                sessionId: scanSessionId.current,
              };
              urls.current.push(frame.dataUrl);
              dispatch({ type: "FRAME_ACCEPTED", frame });
              setFlash((f) => f + 1);
            }
          }
        }
        await sleep(STEP);
      }
    })();
    return () => { stop = true; };
  }, [phase, dispatch, video, boxRef]);

  return { count, flash, notice };
}
