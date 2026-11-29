import type { FaceDetector } from "@mediapipe/tasks-vision";

const getBase = () => (import.meta.env.BASE_URL ?? "/").replace(/\/$/, "");

// Self-hosted in /public/models with CDN fallback
const LOCAL_WASM = `${getBase()}/models/wasm`;
const CDN_WASM = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm";

const LOCAL_MODEL = `${getBase()}/models/blaze_face_short_range.tflite`;
const CDN_MODEL = "https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite";

let p: Promise<FaceDetector> | null = null;
let det: FaceDetector | null = null;

export function getDetector() {
  return (p ??= (async () => {
    const { FaceDetector, FilesetResolver } = await import("@mediapipe/tasks-vision"); // lazy
    
    // Try self-hosted wasm first, fallback to CDN if unavailable
    let fs;
    try {
      fs = await FilesetResolver.forVisionTasks(LOCAL_WASM);
    } catch {
      fs = await FilesetResolver.forVisionTasks(CDN_WASM);
    }

    const createWithModel = async (modelPath: string) => {
      const make = (delegate: "GPU" | "CPU"): Promise<FaceDetector> =>
        FaceDetector.createFromOptions(fs, {
          baseOptions: { modelAssetPath: modelPath, delegate },
          runningMode: "VIDEO",
          minDetectionConfidence: 0.6,
        });
      return await make("GPU").catch(() => make("CPU"));
    };

    try {
      det = await createWithModel(LOCAL_MODEL);
    } catch {
      det = await createWithModel(CDN_MODEL);
    }

    return det;
  })().catch((e) => {
    p = null;
    throw e;
  }));
}

export const detect = (v: HTMLVideoElement, ts: number) => det!.detectForVideo(v, ts).detections;
