import { useEffect, useState } from "react";
import { animate, motion } from "framer-motion";

export function useCountUp(target: number, run: boolean, ms = 1200) {
  const [v, setV] = useState(0);
  useEffect(() => { if (!run) return; const c = animate(0, target, { duration: ms / 1000, ease: "easeOut", onUpdate: (x) => setV(Math.round(x)) }); return () => c.stop(); }, [target, run, ms]);
  return v;
}

export const ScoreBar = ({ value, color, delay = 0.3 }: { value: number; color: string; delay?: number }) => (
  <div className="h-3 w-full overflow-hidden rounded-full bg-baby" role="presentation">
    <motion.div className="h-full rounded-full" style={{ background: color }} initial={{ width: 0 }} animate={{ width: `${Math.round(value * 100)}%` }}
      transition={{ type: "spring", stiffness: 60, damping: 16, delay }} />
  </div>
);

const HEARTS = Array.from({ length: 14 }, (_, i) => ({ id: i, x: (Math.random() - 0.5) * 320, y: 160 + Math.random() * 220, d: Math.random() * 0.5, s: 14 + Math.random() * 16, e: ["💗", "💖", "✨", "💕"][i % 4] }));
export const HeartsBurst = () => (
  <div className="pointer-events-none absolute inset-0 grid place-items-center overflow-visible" aria-hidden>
    {HEARTS.map((h) => (
      <motion.span key={h.id} className="absolute" style={{ fontSize: h.s }} initial={{ opacity: 0, x: 0, y: 0, scale: 0.4 }}
        animate={{ opacity: [0, 1, 0], x: h.x, y: -h.y, scale: 1 }} transition={{ duration: 2.2, delay: h.d, ease: "easeOut" }}>{h.e}</motion.span>
    ))}
  </div>
);
