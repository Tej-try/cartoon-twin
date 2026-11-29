import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import confetti from "canvas-confetti";
import { useApp } from "../../state/AppContext";
import { useReducedMotion } from "../../hooks/useReducedMotion";
import { CHARACTERS } from "../../data/characters";
import { getCharacterName } from "../../data/characterNames";
import { art } from "../decorations/art";
import { Button } from "../common/ui";
import { displayScore } from "../../utils/scoring";
import { useCountUp, HeartsBurst } from "./ResultParts";

const SHAPE: Record<string, confetti.Shape> = { shinchan: "star", doraemon: "circle", hattori: "square" };
// beats (ms): bg → "YOUR CARTOON TWIN IS…" → frame → art → name+confetti → score → message → button
const BEATS = [0, 400, 1400, 2000, 2400, 3400, 4200, 5000];

export function RevealSequence() {
  const { state, dispatch } = useApp();
  const rm = useReducedMotion();
  const [step, setStep] = useState(0);
  const r = state.result!,
    c = CHARACTERS.find((x) => x.id === r.winner)!;
  const winnerImg = r.winnerImage || r.scores[r.winner]?.bestImage || art(c.id);
  const winnerName = r.winnerName || r.scores[r.winner]?.characterName || getCharacterName(winnerImg, c.id);
  const score = useCountUp(displayScore(r.scores[r.winner].raw), step >= 5);
  const done = () => dispatch({ type: "REVEAL_DONE" });

  useEffect(() => {
    const t = BEATS.map((ms, i) => setTimeout(() => setStep(i + 1), rm ? i * 150 : ms));
    return () => t.forEach(clearTimeout);
  }, [rm]);

  useEffect(() => {
    if (step !== 5 || rm) return;
    confetti({
      particleCount: 110,
      spread: 85,
      origin: { y: 0.5 },
      colors: [c.color, "#FF8FB8", "#E9DDFE", "#FFD1E2"],
      shapes: [SHAPE[c.id] ?? "circle"],
      scalar: 1.2,
    });
  }, [step, rm, c]);

  return (
    <div className="relative flex min-h-[80dvh] flex-col items-center justify-center gap-4 text-center">
      <motion.div
        aria-hidden
        className="fixed inset-0 -z-0"
        initial={{ opacity: 0 }}
        animate={{ opacity: step >= 1 ? 1 : 0 }}
        transition={{ duration: 0.8 }}
        style={{ background: `radial-gradient(circle at 50% 45%, ${c.color}33, #FFE0ED 60%, #FFF0F6)` }}
      />
      <button onClick={done} className="absolute right-0 top-0 z-20 rounded-full px-3 py-1 text-xs font-bold text-muted underline">
        Skip
      </button>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: step >= 2 ? 1 : 0 }}
        className="relative z-10 font-display text-xl font-bold tracking-widest text-ink sm:text-2xl"
      >
        YOUR CARTOON TWIN IS…
      </motion.p>

      <div className="relative z-10 grid h-64 w-64 place-items-center sm:h-72 sm:w-72">
        <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-90" aria-hidden style={{ filter: `drop-shadow(0 0 12px ${c.color})` }}>
          <motion.circle
            cx="50"
            cy="50"
            r="47"
            fill="none"
            stroke={c.color}
            strokeWidth="2.5"
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: step >= 3 ? 1 : 0 }}
            transition={{ duration: 0.7 }}
          />
        </svg>

        {/* Decorative ribbon top */}
        <motion.img
          src={art("ribbon")}
          alt=""
          aria-hidden
          className="absolute -top-4 w-12"
          initial={{ y: -20, opacity: 0 }}
          animate={step >= 3 ? { y: 0, opacity: 1 } : {}}
          transition={{ duration: 0.5 }}
        />

        <motion.img
          src={r.winnerImage || art(c.id)}
          alt={c.name}
          className="h-48 w-48 sm:h-56 sm:w-56 object-contain rounded-2xl drop-shadow-md"
          initial={{ scale: 0.2, opacity: 0 }}
          animate={step >= 4 ? { scale: 1, opacity: 1 } : {}}
          transition={{ type: "spring", stiffness: 220, damping: 9 }}
        />
        {step >= 5 && !rm && <HeartsBurst />}
      </div>

      <div className="relative z-10 space-y-1">
        <h1 aria-label={`${winnerName}!`} className="font-display text-5xl font-bold uppercase sm:text-6xl" style={{ color: c.color }}>
          {[...`${winnerName}! 💗`].map((ch, i) => (
            <motion.span
              key={i}
              className="inline-block"
              initial={{ y: 30, opacity: 0 }}
              animate={step >= 5 ? { y: 0, opacity: 1 } : {}}
              transition={{ type: "spring", stiffness: 300, damping: 10, delay: i * 0.04 }}
            >
              {ch === " " ? "\u00A0" : ch}
            </motion.span>
          ))}
        </h1>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: step >= 5 ? 1 : 0 }}
          className="font-display text-lg font-bold text-muted"
        >
          Your face matches with {winnerName} from {c.name}!
        </motion.p>
      </div>

      <motion.p
        initial={{ opacity: 0, y: 10 }}
        animate={step >= 6 ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
        className="relative z-10 font-display text-2xl font-bold text-ink"
      >
        {score}% <span className="text-lg text-muted">visual similarity</span>
      </motion.p>

      <motion.p initial={{ opacity: 0 }} animate={{ opacity: step >= 7 ? 1 : 0 }} className="relative z-10 max-w-sm text-muted">
        {c.message}
      </motion.p>

      <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: step >= 8 ? 1 : 0, scale: step >= 8 ? 1 : 0 }} className="relative z-10">
        <Button onClick={done}>SEE MY RESULTS</Button>
      </motion.div>
    </div>
  );
}
