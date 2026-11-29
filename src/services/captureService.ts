import { toGray, dHash, laplacianVar } from "../utils/imageProcessing";
import type { Box } from "../state/machine";

export const BLUR_MIN = 25; // tune on real cameras
export interface Shot { blob: Blob; hash: string; sharp: boolean; box: Box }

const px = (src: CanvasImageSource, w: number, h: number) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  const x = c.getContext("2d", { willReadFrequently: true })!; x.drawImage(src, 0, 0, w, h);
  return toGray(x.getImageData(0, 0, w, h).data);
};

/** Crop the face (padded) from RAW video pixels (never the mirrored preview) → 224×224 JPEG. */
export async function captureFace(v: HTMLVideoElement, box: Box): Promise<Shot> {
  const side = Math.max(box.width, box.height) * 1.7;
  const cx = box.originX + box.width / 2, cy = box.originY + box.height / 2 - box.height * 0.05;
  const sx = Math.max(0, cx - side / 2), sy = Math.max(0, cy - side / 2);
  const s = Math.min(side, v.videoWidth - sx, v.videoHeight - sy);
  const c = document.createElement("canvas"); c.width = c.height = 224;
  c.getContext("2d")!.drawImage(v, sx, sy, s, s, 0, 0, 224, 224);
  const blob = await new Promise<Blob>((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error("toBlob"))), "image/jpeg", 0.92));
  return { blob, box, hash: dHash(px(c, 9, 8)), sharp: laplacianVar(px(c, 64, 64), 64, 64) >= BLUR_MIN };
}
