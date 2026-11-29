const URL_ = import.meta.env.VITE_GOOGLE_APPS_SCRIPT_URL;
export const uploadsEnabled = Boolean(URL_);
export const deletionContact = import.meta.env.VITE_DELETION_CONTACT;
console.log("[upload] URL used by app:", URL_);
const b64 = (b: Blob) => new Promise<string>((res, rej) => {
  const r = new FileReader(); r.onload = () => res((r.result as string).split(",")[1]); r.onerror = () => rej(r.error); r.readAsDataURL(b);
});

export interface UploadPayload { sessionId: string; character: string; scores: Record<string, number>; modelId?: string; frames: Blob[] }
export interface UploadResult { ok: boolean; detail?: string }

/** Call ONLY after explicit user consent. Returns the server's real answer (and its error text) so failures are visible. */
export async function uploadSession(p: UploadPayload): Promise<UploadResult> {
  if (!URL_) return { ok: false, detail: "No VITE_GOOGLE_APPS_SCRIPT_URL set (restart `npm run dev` after editing .env)" };
  if (!p.frames.length) return { ok: false, detail: "No frames in memory to upload" };
  try {
    const body = JSON.stringify({ action: "upload", sessionId: p.sessionId, timestamp: new Date().toISOString(), character: p.character,
      scores: p.scores, modelId: p.modelId, frames: await Promise.all(p.frames.map(b64)) });
    const resp = await fetch(URL_, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body });
    const text = await resp.text();
    let json: any; try { json = JSON.parse(text); } catch { return { ok: false, detail: `Server returned non-JSON (HTTP ${resp.status}). Usually the web app isn't set to "Anyone" or the old version is deployed. Start: ${text.slice(0, 120)}` }; }
    console.log("[upload] server response:", json);
    if (json.ok) return { ok: true };
    return { ok: false, detail: [json.error, ...(json.errors ?? [])].filter(Boolean).join(" | ") || `framesSaved=${json.framesSaved}, sheetOk=${json.sheetOk}` };
  } catch (err: any) {
    return { ok: false, detail: `Network/CORS error: ${err?.message ?? err}` };
  }
}