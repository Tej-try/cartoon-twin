import { AnimatePresence, motion } from "framer-motion";
import type { CapturedFrame } from "../../state/machine";

export const Corners = () => (
  <div aria-hidden className="pointer-events-none absolute inset-3">
    {["left-0 top-0 border-l-4 border-t-4 rounded-tl-3xl", "right-0 top-0 border-r-4 border-t-4 rounded-tr-3xl",
      "bottom-0 left-0 border-b-4 border-l-4 rounded-bl-3xl", "bottom-0 right-0 border-b-4 border-r-4 rounded-br-3xl"]
      .map((c) => <span key={c} className={`absolute h-8 w-8 border-cream/90 ${c}`} />)}
  </div>
);

export function CountdownRing({ count }: { count: number }) {
  return (
    <div className="pointer-events-none absolute inset-0 grid place-items-center bg-ink/10">
      <svg viewBox="0 0 120 120" className="absolute h-40 w-40 -rotate-90 sm:h-52 sm:w-52" aria-hidden>
        <circle cx="60" cy="60" r="52" fill="none" stroke="#FFFBFD" strokeOpacity=".5" strokeWidth="6" />
        <motion.circle key={count} cx="60" cy="60" r="52" fill="none" stroke="#F45F9A" strokeWidth="6" strokeLinecap="round"
          initial={{ pathLength: 1 }} animate={{ pathLength: 0 }} transition={{ duration: 1, ease: "linear" }} />
      </svg>
      <AnimatePresence mode="wait">
        <motion.span key={count} role="status" initial={{ scale: 0.3, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 1.6, opacity: 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 18 }} className="font-display text-7xl font-bold text-cream drop-shadow-[0_4px_12px_#F45F9A] sm:text-8xl">{count}</motion.span>
      </AnimatePresence>
    </div>
  );
}

export const ShutterFlash = ({ flash }: { flash: number }) => flash === 0 ? null : (
  <motion.div key={flash} aria-hidden initial={{ opacity: 0.85 }} animate={{ opacity: 0 }} transition={{ duration: 0.18 }} className="pointer-events-none absolute inset-0 bg-white" />
);

export const CaptureProgress = ({ n, max }: { n: number; max: number }) => (
  <div className="h-2 w-full max-w-xs overflow-hidden rounded-full bg-baby" role="progressbar" aria-valuemin={0} aria-valuemax={max} aria-valuenow={n}>
    <motion.div className="h-full rounded-full bg-strong" animate={{ width: `${(n / max) * 100}%` }} transition={{ type: "spring", stiffness: 120, damping: 20 }} />
  </div>
);

export const FrameGallery = ({ frames }: { frames: CapturedFrame[] }) => (
  <ul className="flex min-h-20 flex-wrap justify-center gap-2" aria-label="Captured frames">
    <AnimatePresence>
      {frames.map((f, i) => (
        <motion.li key={f.id} layout initial={{ scale: 0, rotate: -8 }} animate={{ scale: 1, rotate: (i % 2 ? 1 : -1) * 2 }} exit={{ scale: 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 16 }} className="w-16 text-center">
          <img src={f.dataUrl} alt="" className="aspect-square w-full -scale-x-100 rounded-xl border-2 border-pink object-cover" />
          <span className="text-[10px] font-bold text-muted">Frame {String(i + 1).padStart(2, "0")}</span>
        </motion.li>
      ))}
    </AnimatePresence>
  </ul>
);
