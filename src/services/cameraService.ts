import type { CameraErrorReason } from "../state/machine";
export type Facing = "user" | "environment";
const fail = (reason: CameraErrorReason) => ({ reason });

let activeStream: MediaStream | null = null;

export function getActiveStream(): MediaStream | null {
  if (activeStream && activeStream.active && activeStream.getVideoTracks().some((t) => t.readyState === "live")) {
    return activeStream;
  }
  return null;
}

export function setActiveStream(s: MediaStream | null) {
  activeStream = s;
}

export async function startCamera(facing: Facing = "user"): Promise<MediaStream> {
  if (!window.isSecureContext) throw fail("insecure-context");
  if (!navigator.mediaDevices?.getUserMedia) throw fail("unsupported");
  try {
    const s = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: facing, width: { ideal: 1280 }, height: { ideal: 720 } },
      audio: false,
    });
    activeStream = s;
    return s;
  } catch (e: any) {
    const map: Record<string, CameraErrorReason> = {
      NotAllowedError: "denied",
      SecurityError: "denied",
      NotFoundError: "not-found",
      OverconstrainedError: "not-found",
      NotReadableError: "in-use",
      AbortError: "in-use",
    };
    throw fail(map[e?.name] ?? "init-failed");
  }
}

export const stopCamera = (s?: MediaStream | null) => {
  s?.getTracks().forEach((t) => t.stop());
  if (s && s === activeStream) activeStream = null;
};

export async function hasMultipleCameras() {
  try {
    return (await navigator.mediaDevices.enumerateDevices()).filter((d) => d.kind === "videoinput").length > 1;
  } catch {
    return false;
  }
}
