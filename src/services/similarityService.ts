import { cosine, mean, trimmedMean } from "../utils/cosineSimilarity";
import { getAdapter, getReferenceEmbeddings, warmup, MODEL_ID, type Progress } from "./embeddingService";
import { CHARACTERS } from "../data/characters";
import { getCharacterName } from "../data/characterNames";
import { BASELINES } from "../data/baselines";
import type { CapturedFrame, MatchResult } from "../state/machine";

export interface Ranked {
  id: string;
  raw: number;
  adjusted: number;
  perFrame: number[];
  bestImage: string;
  bestImageIndex: number;
  characterName: string;
}

/** Strategy: match against each individual character image across cartoons,
 *  finding the closest individual character in each cartoon and overall. */
export function rank(frames: Float32Array[], refs: Record<string, Float32Array[]>, baselines: Record<string, number> = {}): Ranked[] {
  return Object.entries(refs).map(([id, rs]) => {
    // For each individual character image in this cartoon, compute similarity to user frames
    const charScores = rs.map((r, idx) => {
      const perFrame = frames.map((u) => cosine(u, r));
      const score = trimmedMean(perFrame);
      return { idx, score, perFrame };
    });

    // Find the closest individual character within this cartoon
    charScores.sort((a, b) => b.score - a.score);
    const best = charScores[0];
    const raw = best.score;
    const adjusted = raw - (baselines[id] ?? 0);

    const c = CHARACTERS.find((char) => char.id === id);
    const base = (import.meta.env.BASE_URL ?? "/").replace(/\/$/, "");
    const bestImage = c?.refs[best.idx] ?? `${base}/assets/characters/${id}/ref-01.jpg`;
    const characterName = getCharacterName(bestImage, id);

    return { id, raw, adjusted, perFrame: best.perFrame, bestImage, bestImageIndex: best.idx, characterName };
  }).sort((a, b) => b.adjusted - a.adjusted);
}

/** Share of frames whose own top character equals `id`. */
export function agreement(ranked: Ranked[], id: string) {
  const n = ranked[0].perFrame.length; if (!n) return 0;
  let w = 0;
  for (let i = 0; i < n; i++) if (ranked.reduce((b, r) => (r.perFrame[i] - (BASELINES[r.id] ?? 0) > b.v ? { id: r.id, v: r.perFrame[i] - (BASELINES[r.id] ?? 0) } : b), { id: "", v: -Infinity }).id === id) w++;
  return w / n;
}

/** Leave-one-out sanity check: each reference should rank as its own character against the rest. */
export function selfTest(refs: Record<string, Float32Array[]>, baselines: Record<string, number> = {}) {
  const per: Record<string, { correct: number; total: number }> = {};
  for (const [id, rs] of Object.entries(refs)) {
    per[id] = { correct: 0, total: 0 };
    if (rs.length < 2) continue;
    rs.forEach((q, i) => {
      const held = { ...refs, [id]: rs.filter((_, j) => j !== i) };
      per[id].total++; if (rank([q], held, baselines)[0].id === id) per[id].correct++;
    });
  }
  const correct = Object.values(per).reduce((n, p) => n + p.correct, 0), total = Object.values(per).reduce((n, p) => n + p.total, 0);
  return { per, correct, total, accuracy: total ? correct / total : 0 };
}

export async function analyze(frames: CapturedFrame[], onProgress?: (p: Progress) => void): Promise<MatchResult> {
  await warmup((p) => p.status === "progress" && onProgress?.({ stage: "model", done: Math.round(p.progress ?? 0), total: 100, label: "model" }));
  const refs = await getReferenceEmbeddings(CHARACTERS, onProgress);
  const embs: Float32Array[] = [];
  for (const f of frames) { embs.push(await getAdapter().embed(f.blob)); onProgress?.({ stage: "frames", done: embs.length, total: frames.length }); }
  const totalCharacters = Object.values(refs).reduce((n, rs) => n + rs.length, 0);
  onProgress?.({ stage: "compare", done: totalCharacters, total: totalCharacters, label: `all ${totalCharacters} characters` });
  const ranked = rank(embs, refs, BASELINES);
  return {
    winner: ranked[0].id,
    winnerImage: ranked[0].bestImage,
    winnerName: ranked[0].characterName,
    modelId: MODEL_ID,
    agreement: agreement(ranked, ranked[0].id),
    totalCharactersCompared: totalCharacters,
    scores: Object.fromEntries(
      ranked.map((r) => [r.id, { raw: r.raw, adjusted: r.adjusted, bestImage: r.bestImage, characterName: r.characterName }])
    ),
  };
}
