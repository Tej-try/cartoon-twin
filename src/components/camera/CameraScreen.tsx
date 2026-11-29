import { useCallback, useEffect, useRef, useState } from "react";
import { useApp } from "../../state/AppContext";
import { startCamera, stopCamera, hasMultipleCameras, getActiveStream, setActiveStream, type Facing } from "../../services/cameraService";
import { warmup } from "../../services/embeddingService";
import { getDetector } from "../../services/faceDetectionService";
import { useFaceDetection } from "../../hooks/useFaceDetection";
import { useScanner, MAX } from "../../hooks/useScanner";
import { Corners, CountdownRing, ShutterFlash, CaptureProgress, FrameGallery } from "../scanner/ScannerParts";
import { Button, Pill } from "../common/ui";
import type { CameraErrorReason, Phase } from "../../state/machine";
import type { Hint } from "../../utils/faceQuality";

const ERR: Record<CameraErrorReason, string> = {
  denied: "Camera permission was blocked. Allow camera access in your browser's site settings, then retry 💗",
  "not-found": "We couldn't find a camera on this device 🥺",
  "in-use": "Your camera seems busy. Close other apps using it, then retry.",
  unsupported: "This browser doesn't support camera access. Try Chrome, Edge or Safari.",
  "insecure-context": "Camera needs a secure (HTTPS) page. Open this site over HTTPS.",
  "init-failed": "Something went wrong starting the camera or face finder. Let's try again!",
};
const HINT: Record<Hint, string> = {
  none: "", ok: "", "no-face": "Come a little closer, cutie!", multiple: "One cutie at a time, please!",
  "low-conf": "Hmm, let's get a clearer view of you", closer: "A bit closer, cutie!",
  edge: "Keep your whole face inside the frame", center: "Move to the middle of the frame",
};
const TITLE: Partial<Record<Phase, string>> = {
  CAMERA_STARTING: "Waking up the camera… 📷", SCAN_WAITING: "Come a little closer, cutie!",
  SCAN_FACE_DETECTED: "There you are! Hold still…", SCAN_COUNTDOWN: "3… 2… 1…", SCAN_CAPTURING: "Capturing your cuteness…",
};

export function CameraScreen() {
  const { state, dispatch } = useApp();
  const { phase } = state;
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [facing, setFacing] = useState<Facing>("user");
  const [multi, setMulti] = useState(false);
  const live = phase !== "CAMERA_STARTING" && phase !== "CAMERA_ERROR";
  const { hint, boxRef } = useFaceDetection(videoRef, live, phase, dispatch);
  const { count, flash, notice } = useScanner(phase, dispatch, videoRef, boxRef);

  const attach = useCallback(async (s: MediaStream) => {
    if (streamRef.current && streamRef.current !== s) {
      stopCamera(streamRef.current);
    }
    streamRef.current = s;
    setActiveStream(s);
    const v = videoRef.current;
    if (v) {
      v.srcObject = s;
      await v.play().catch(() => {});
    }
  }, []);

  // Check for live stream reuse on mount
  useEffect(() => {
    const active = getActiveStream();
    if (active) {
      attach(active);
      hasMultipleCameras().then(setMulti);
      getDetector().catch(() => {});
      warmup().catch(() => {});
      if (phase === "CAMERA_STARTING") {
        dispatch({ type: "CAMERA_READY" });
      }
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Start camera + load detector (when entering CAMERA_STARTING without an active stream)
  useEffect(() => {
    if (phase !== "CAMERA_STARTING") return;
    if (getActiveStream()) return;
    let cancelled = false;
    (async () => {
      try {
        const s = await startCamera(facing);
        if (cancelled) return stopCamera(s);
        await attach(s);
        await getDetector();
        warmup().catch(() => {}); // preload CLIP while the user lines up
        if (cancelled) return;
        setMulti(await hasMultipleCameras());
        dispatch({ type: "CAMERA_READY" });
      } catch (e: any) {
        if (!cancelled) dispatch({ type: "CAMERA_FAILED", reason: e?.reason ?? "init-failed" });
      }
    })();
    return () => { cancelled = true; };
  }, [phase === "CAMERA_STARTING", facing]); // eslint-disable-line react-hooks/exhaustive-deps

  const flip = async () => {
    const next: Facing = facing === "user" ? "environment" : "user";
    try {
      const s = await startCamera(next);
      await attach(s);
      setFacing(next);
    } catch {
      /* keep current stream */
    }
  };

  const border = phase === "SCAN_WAITING" ? "border-baby" : phase === "CAMERA_STARTING" ? "border-lav" : "border-strong shadow-[0_0_32px_#FF8FB8]";
  const error = phase === "CAMERA_ERROR";

  return (
    <div className="flex w-full flex-col items-center gap-4 py-6">
      <h1 aria-live="polite" className="text-center font-display text-2xl font-bold sm:text-3xl">
        {error ? "Camera trouble 🥺" : TITLE[phase]}
      </h1>
      <div className={`relative aspect-[3/4] w-full max-w-sm overflow-hidden rounded-[2.5rem] border-4 bg-bg2 transition-all sm:aspect-[4/3] sm:max-w-xl ${border}`}>
        {/* mirrored preview only; capture will use raw pixels */}
        <video ref={videoRef} playsInline muted autoPlay className={`h-full w-full -scale-x-100 object-cover ${error ? "hidden" : ""}`} />
        {live && <Corners />}
        {phase === "SCAN_COUNTDOWN" && <CountdownRing count={count} />}
        <ShutterFlash flash={flash} />
        {error && <p className="grid h-full place-items-center p-6 text-center text-muted">{ERR[state.cameraError ?? "init-failed"]}</p>}
      </div>
      <p aria-live="polite" className="min-h-6 text-center text-sm font-bold text-muted">{live && phase === "SCAN_WAITING" ? HINT[hint] : ""}</p>
      <div className="flex flex-wrap justify-center gap-3">
        {error && <Button onClick={() => dispatch({ type: "RETRY_CAMERA" })}>RETRY 💗</Button>}
        {live && multi && <Button className="!bg-lav !text-ink !shadow-none" onClick={flip}>SWITCH CAMERA</Button>}
        {(phase === "SCAN_COUNTDOWN" || phase === "SCAN_CAPTURING") &&
          <Button className="!bg-lav !text-ink !shadow-none" onClick={() => dispatch({ type: "CAPTURE_ABORTED" })}>RETRY</Button>}
      </div>
      {notice && phase === "SCAN_WAITING" && <p role="alert" className="text-center text-sm font-bold text-strong">{notice}</p>}
      {phase === "SCAN_CAPTURING" && <CaptureProgress n={state.frames.length} max={MAX} />}
      {(phase === "SCAN_CAPTURING" || state.frames.length > 0) && <FrameGallery frames={state.frames} />}
      {live && <Pill>{phase.replace("SCAN_", "").toLowerCase().replace("_", " ")}</Pill>}
    </div>
  );
}
