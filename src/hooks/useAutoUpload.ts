import { useEffect, useRef } from "react";
import { useApp } from "../state/AppContext";
import { uploadSession, uploadsEnabled } from "../services/uploadService";

/**
 * Fires a background batch upload the moment phase === "REVEAL"
 * (frames captured + CLIP result ready, reveal animation just started).
 * By the time the user clicks "SEE MY RESULTS" the upload is already done.
 *
 * Runs exactly once per scan session. Stores result in a ref so
 * ConsentPanel can read it without re-triggering a second upload.
 */
export type UploadStatus = "idle" | "uploading" | "done" | "failed";

// Module-level store so ConsentPanel can read the same status
// without prop-drilling through the state machine.
let _status: UploadStatus = "idle";
let _listeners: Array<(s: UploadStatus) => void> = [];

export function getUploadStatus() { return _status; }
export function subscribeUploadStatus(fn: (s: UploadStatus) => void) {
  _listeners.push(fn);
  return () => { _listeners = _listeners.filter((l) => l !== fn); };
}
function setStatus(s: UploadStatus) {
  _status = s;
  _listeners.forEach((l) => l(s));
}

export function useAutoUpload() {
  const { state } = useApp();
  const firedRef = useRef(false);

  useEffect(() => {
    // Trigger as soon as we have both frames and a result (REVEAL phase)
    if (
      !uploadsEnabled ||
      firedRef.current ||
      state.phase !== "REVEAL" ||
      !state.result ||
      state.frames.length === 0
    ) return;

    firedRef.current = true;
    setStatus("uploading");

    const r = state.result;
    const sessionId = state.frames[0]?.sessionId ?? crypto.randomUUID();
    const charLabel  = r.winnerName ? `${r.winnerName} (${r.winner})` : r.winner;

    console.log(`[autoUpload] Starting background upload — ${state.frames.length} frames, session ${sessionId}`);

    uploadSession({
      sessionId,
      character: charLabel,
      modelId: r.modelId,
      scores: Object.fromEntries(
        Object.entries(r.scores).map(([k, v]) => [k, v.raw])
      ),
      frames: state.frames.map((f) => f.blob),
    }).then((res) => {
      console.log("[autoUpload] Done:", res);
      setStatus(res.ok ? "done" : "failed");
    });

    // Reset fired-flag when user resets to scan again
    return () => {};
  }, [state.phase, state.result, state.frames]);

  // Reset for next scan when user hits RESET
  useEffect(() => {
    if (state.phase === "SCAN_WAITING" || state.phase === "WELCOME") {
      firedRef.current = false;
      setStatus("idle");
    }
  }, [state.phase]);
}
