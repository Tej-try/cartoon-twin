import { l2normalize } from "../utils/cosineSimilarity";
import type { Character } from "../data/characters";
import PRECOMPUTED_EMBEDDINGS from "../data/referenceEmbeddings.json";

export const MODEL_ID = "Xenova/clip-vit-base-patch32";
const CACHE_VERSION = 1;
export interface Progress { stage: "model" | "refs" | "frames" | "compare"; done: number; total: number; label?: string }

/** Swap models by implementing this (e.g. DINOv2). Must return L2-normalised image embeddings. */
export interface EmbeddingAdapter {
  id: string;
  load(cb?: (p: { status: string; progress?: number }) => void): Promise<void>;
  embed(image: Blob): Promise<Float32Array>;
}

export class ClipAdapter implements EmbeddingAdapter {
  private model: any; private processor: any; private T: any;
  constructor(public id = MODEL_ID) {}
  async load(cb?: (p: any) => void) {
    if (this.model) return;
    this.T = await import("@huggingface/transformers"); // lazy: keeps the landing page light
    this.processor = await this.T.AutoProcessor.from_pretrained(this.id, { progress_callback: cb });
    this.model = await this.T.CLIPVisionModelWithProjection.from_pretrained(this.id, { dtype: "q8", device: "wasm", progress_callback: cb });
  }
  async embed(img: Blob) { // image-to-image: vision tower only, no text prompts
    const inputs = await this.processor(await this.T.RawImage.fromBlob(img));
    const { image_embeds } = await this.model(inputs);
    return l2normalize(Float32Array.from(image_embeds.data as Float32Array));
  }
}

let adapter: EmbeddingAdapter | null = null, loading: Promise<void> | null = null;
export const getAdapter = () => (adapter ??= new ClipAdapter());
export const warmup = (cb?: (p: any) => void) => (loading ??= getAdapter().load(cb).catch((e) => { loading = null; throw e; }));

// ---- IndexedDB cache (silently disabled if unavailable) ----
const open = () => new Promise<IDBDatabase>((res, rej) => {
  const r = indexedDB.open("pookie-match", 1);
  r.onupgradeneeded = () => r.result.createObjectStore("emb");
  r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
});
const idb = async <T,>(mode: IDBTransactionMode, f: (s: IDBObjectStore) => IDBRequest<T>) => {
  try { const db = await open(); return await new Promise<T | undefined>((res, rej) => { const r = f(db.transaction("emb", mode).objectStore("emb")); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }); }
  catch { return undefined; }
};

/** Reference embeddings per character id; ships precomputed JSON to skip first-run work, with IDB cache and live-fetch fallback. */
export async function getReferenceEmbeddings(chars: Character[], onProgress?: (p: Progress) => void) {
  const out: Record<string, Float32Array[]> = {};
  const pre = PRECOMPUTED_EMBEDDINGS as Record<string, number[][]>;

  // Check if static precomputed embeddings cover all requested characters
  const hasAllPrecomputed = chars.every((c) => Array.isArray(pre[c.id]) && pre[c.id].length > 0);
  if (hasAllPrecomputed) {
    const total = chars.reduce((n, c) => n + (pre[c.id]?.length ?? 0), 0);
    let done = 0;
    for (const c of chars) {
      out[c.id] = pre[c.id].map((arr) => {
        done++;
        onProgress?.({ stage: "refs", done, total, label: `${c.name} (${done}/${total})` });
        return Float32Array.from(arr);
      });
    }
    return out;
  }

  // Fallback: load from IndexedDB cache or embed reference images on the fly
  const total = chars.reduce((n, c) => n + c.refs.length, 0);
  let done = 0;
  for (const c of chars) {
    out[c.id] = [];
    for (const url of c.refs) {
      const key = `${getAdapter().id}|v${CACHE_VERSION}|${url}`;
      let e = (await idb<Float32Array>("readonly", (s) => s.get(key))) as Float32Array | undefined;
      if (!e) {
        try {
          const res = await fetch(url);
          if (!res.ok) throw new Error(String(res.status));
          e = await getAdapter().embed(await res.blob());
          await idb("readwrite", (s) => s.put(e, key));
        } catch {
          e = undefined;
        }
      }
      if (e) out[c.id].push(e);
      onProgress?.({ stage: "refs", done: ++done, total, label: c.name });
    }
    if (!out[c.id].length) {
      throw new Error(`No usable reference images for ${c.name}. Add images under public/assets/characters/${c.id}/.`);
    }
  }
  return out;
}
