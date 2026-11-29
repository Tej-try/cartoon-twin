import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useApp } from "../../state/AppContext";
import { analyze } from "../../services/similarityService";
import type { Progress } from "../../services/embeddingService";
import { CHARACTERS } from "../../data/characters";
import { art } from "../decorations/art";

const LINES = [
  "Looking at your cute features...",
  "Scanning cartoon character database...",
  "Matching with characters from Shinchan, Doraemon & Hattori...",
  "Finding your closest character match..."
];
const STAGE = {
  model: "Loading AI model",
  refs: "Loading characters",
  frames: "Analyzing your scan",
  compare: "Comparing with all characters"
} as const;

/** Progress shown is real work only: model download %, reference images done, frames embedded. */
export function ProcessingRunner() {
  const { state, dispatch } = useApp();
  const [p, setP] = useState<Progress | null>(null);
  const [line, setLine] = useState(0);

  useEffect(() => { const id = setInterval(() => setLine((l) => (l + 1) % LINES.length), 1800); return () => clearInterval(id); }, []);
  useEffect(() => {
    let off = false;
    // min display time so the screen never just flashes
    Promise.all([analyze(state.frames, (x) => !off && setP(x)), new Promise((r) => setTimeout(r, 1500))])
      .then(([result]) => !off && dispatch({ type: "ANALYSIS_DONE", result }))
      .catch((e) => !off && dispatch({ type: "ANALYSIS_FAILED", message: e?.message ?? "Analysis failed" }));
    return () => { off = true; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const glowAll = p?.stage === "frames" || p?.stage === "compare";
  const frac = p && p.total ? p.done / p.total : 0;
  return (
    <div className="flex flex-col items-center gap-5 py-10 text-center">
      <h1 className="font-display text-3xl font-bold sm:text-4xl">Finding your cartoon twin...</h1>
      <div aria-live="polite" className="h-6"><AnimatePresence mode="wait">
        <motion.p key={line} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="font-bold text-muted">{LINES[line]}</motion.p>
      </AnimatePresence></div>

      <div className="relative w-full max-w-sm">
        <div className="relative mx-auto grid h-20 w-20 place-items-center">
          {[0, 1].map((i) => <span key={i} className="a-twinkle absolute inset-0 rounded-full border-4 border-pink" style={{ ["--d" as any]: "2.4s", ["--l" as any]: `${-i * 1.2}s` }} />)}
          <span className="text-4xl" aria-hidden>💗</span>
        </div>
        <svg viewBox="0 0 300 80" className="h-16 w-full" aria-hidden>
          {[50, 150, 250].map((x) => <motion.line key={x} x1="150" y1="0" x2={x} y2="80" stroke="#FF8FB8" strokeWidth="3" strokeLinecap="round" strokeDasharray="4 8"
            animate={{ strokeDashoffset: [0, -24] }} transition={{ duration: 1.2, repeat: Infinity, ease: "linear" }} />)}
        </svg>
        <ul className="grid grid-cols-3 gap-3">
          {CHARACTERS.map((c) => {
            const on = glowAll || p?.label?.startsWith(c.name);
            return (
              <motion.li
                key={c.id}
                animate={{ scale: on ? 1.08 : 1, boxShadow: on ? `0 0 24px ${c.color}` : "0 0 0 transparent" }}
                className="rounded-2xl border-2 border-pink/60 bg-cream p-2 text-center"
              >
                <img src={art(c.id)} alt="" className="mx-auto h-12 w-12 object-contain rounded-lg" />
                <span className="block text-xs font-bold mt-1">{c.name}</span>
                <span className="block text-[10px] font-semibold text-muted">{c.refs.length} characters</span>
              </motion.li>
            );
          })}
        </ul>
      </div>

      <div className="w-full max-w-xs">
        <div className="h-3 overflow-hidden rounded-full bg-baby" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(frac * 100)}>
          <motion.div className="h-full rounded-full bg-strong" animate={{ width: `${frac * 100}%` }} transition={{ type: "spring", stiffness: 90, damping: 18 }} />
        </div>
        <p className="mt-2 text-xs font-bold text-muted">
          {p ? `${STAGE[p.stage]} · ${p.stage === "model" ? `${p.done}%` : `${p.done}/${p.total} characters`}` : "Warming up…"}
        </p>
      </div>
    </div>
  );
}
