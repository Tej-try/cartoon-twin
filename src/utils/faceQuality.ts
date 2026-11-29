import type { Box } from "../state/machine";
export type Hint = "none" | "ok" | "no-face" | "multiple" | "low-conf" | "closer" | "edge" | "center";
interface Det { boundingBox?: Box; categories?: { score: number }[] }
export interface Assessment { ok: boolean; hint: Hint; box?: Box }

/** Quality gate: exactly one confident, large, framed, roughly centred face. */
export function assessFace(dets: Det[], vw: number, vh: number): Assessment {
  if (!dets.length) return { ok: false, hint: "no-face" };
  if (dets.length > 1) return { ok: false, hint: "multiple" };
  const b = dets[0].boundingBox;
  if (!b) return { ok: false, hint: "no-face" };
  if ((dets[0].categories?.[0]?.score ?? 0) < 0.7) return { ok: false, hint: "low-conf" };
  if (b.width / vw < 0.25 || b.height / vh < 0.25) return { ok: false, hint: "closer" };
  const mx = vw * 0.03, my = vh * 0.03;
  if (b.originX < mx || b.originY < my || b.originX + b.width > vw - mx || b.originY + b.height > vh - my)
    return { ok: false, hint: "edge" };
  const cx = (b.originX + b.width / 2) / vw, cy = (b.originY + b.height / 2) / vh;
  if (Math.abs(cx - 0.5) > 0.3 || Math.abs(cy - 0.5) > 0.3) return { ok: false, hint: "center" };
  return { ok: true, hint: "ok", box: b };
}
