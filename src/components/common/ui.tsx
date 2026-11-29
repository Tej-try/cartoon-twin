import { motion, type HTMLMotionProps } from "framer-motion";
import { useReducedMotion } from "../../hooks/useReducedMotion";
import type { ReactNode } from "react";

export function Button({ children, className = "", ...p }: HTMLMotionProps<"button">) {
  const rm = useReducedMotion();
  return (
    <motion.button
      whileHover={rm ? undefined : { scale: 1.05, y: -2 }}
      whileTap={{ scale: 0.95 }}
      transition={{ type: "spring", stiffness: 400, damping: 18 }}
      className={`min-h-12 rounded-full bg-strong px-8 font-display text-lg font-bold tracking-wide text-cream shadow-[0_8px_24px_-6px_#F45F9A99] hover:shadow-[0_8px_32px_0_#FF8FB8cc] ${className}`}
      {...p}
    >{children}</motion.button>
  );
}
export const Pill = ({ children }: { children: ReactNode }) => (
  <span className="inline-block rounded-full border border-pink bg-baby px-4 py-1 text-sm font-bold text-ink">{children}</span>
);
export const Card = ({ children, className = "" }: { children: ReactNode; className?: string }) => (
  <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ type: "spring", stiffness: 120, damping: 16 }}
    className={`rounded-3xl border-2 border-dashed border-pink/70 bg-cream p-6 shadow-[0_10px_30px_-12px_#FF8FB8aa] ${className}`}>{children}</motion.div>
);
