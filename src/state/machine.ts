export type CameraErrorReason = "unsupported" | "denied" | "not-found" | "in-use" | "insecure-context" | "init-failed";
export interface Box { originX: number; originY: number; width: number; height: number }
export interface CapturedFrame { id: string; dataUrl: string; blob: Blob; t: number; hash: string; box: Box; sessionId?: string }
export interface MatchResult {
  winner: string;
  winnerImage?: string;
  winnerName?: string;
  scores: Record<string, { raw: number; adjusted: number; bestImage?: string; characterName?: string }>;
  agreement?: number;
  modelId?: string;
  totalCharactersCompared?: number;
}

export type Phase =
  | "WELCOME" | "CAMERA_PERMISSION" | "CAMERA_STARTING" | "CAMERA_ERROR"
  | "SCAN_WAITING" | "SCAN_FACE_DETECTED" | "SCAN_COUNTDOWN" | "SCAN_CAPTURING"
  | "PROCESSING" | "REVEAL" | "RESULTS" | "FATAL_ERROR";

export type Action =
  | { type: "START" } | { type: "REQUEST_CAMERA" } | { type: "CAMERA_READY" }
  | { type: "CAMERA_FAILED"; reason: CameraErrorReason }
  | { type: "FACE_FOUND" } | { type: "FACE_LOST" } | { type: "STABLE" }
  | { type: "COUNTDOWN_DONE" } | { type: "FRAME_ACCEPTED"; frame: CapturedFrame }
  | { type: "CAPTURE_DONE" } | { type: "CAPTURE_ABORTED" }
  | { type: "ANALYSIS_DONE"; result: MatchResult } | { type: "ANALYSIS_FAILED"; message: string }
  | { type: "REVEAL_DONE" } | { type: "RETRY_CAMERA" } | { type: "RESET"; streamAlive?: boolean };

export interface State { phase: Phase; frames: CapturedFrame[]; result?: MatchResult; cameraError?: CameraErrorReason; message?: string }
export const initialState: State = { phase: "WELCOME", frames: [] };

/** action → allowed (from-phase → to-phase). Anything not listed is ignored. */
const T: Record<string, Partial<Record<Phase, Phase>>> = {
  START: { WELCOME: "CAMERA_PERMISSION" },
  REQUEST_CAMERA: { CAMERA_PERMISSION: "CAMERA_STARTING" },
  RETRY_CAMERA: { CAMERA_ERROR: "CAMERA_STARTING" },
  CAMERA_READY: { CAMERA_STARTING: "SCAN_WAITING" },
  CAMERA_FAILED: { CAMERA_STARTING: "CAMERA_ERROR" },
  FACE_FOUND: { SCAN_WAITING: "SCAN_FACE_DETECTED" },
  FACE_LOST: { SCAN_FACE_DETECTED: "SCAN_WAITING", SCAN_COUNTDOWN: "SCAN_WAITING" },
  STABLE: { SCAN_FACE_DETECTED: "SCAN_COUNTDOWN" },
  COUNTDOWN_DONE: { SCAN_COUNTDOWN: "SCAN_CAPTURING" },
  CAPTURE_DONE: { SCAN_CAPTURING: "PROCESSING" },
  CAPTURE_ABORTED: { SCAN_CAPTURING: "SCAN_WAITING", SCAN_COUNTDOWN: "SCAN_WAITING" },
  ANALYSIS_DONE: { PROCESSING: "REVEAL" },
  ANALYSIS_FAILED: { PROCESSING: "FATAL_ERROR" },
  REVEAL_DONE: { REVEAL: "RESULTS" },
};

export function reducer(s: State, a: Action): State {
  if (a.type === "RESET") // always legal; frames/result cleared (caller revokes object URLs)
    return { phase: a.streamAlive ? "SCAN_WAITING" : "CAMERA_PERMISSION", frames: [] };
  if (a.type === "FRAME_ACCEPTED")
    return s.phase === "SCAN_CAPTURING" ? { ...s, frames: [...s.frames, a.frame] } : s;
  const next = T[a.type]?.[s.phase];
  if (!next) return s;
  const base: State = { ...s, phase: next };
  switch (a.type) {
    case "CAMERA_FAILED": return { ...base, cameraError: a.reason };
    case "RETRY_CAMERA": return { ...base, cameraError: undefined };
    case "COUNTDOWN_DONE": return { ...base, frames: [] };
    case "CAPTURE_ABORTED": return { ...base, frames: [] };
    case "ANALYSIS_DONE": return { ...base, result: a.result };
    case "ANALYSIS_FAILED": return { ...base, message: a.message };
    default: return base;
  }
}
