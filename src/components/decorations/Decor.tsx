import { useMemo, type CSSProperties } from "react";
const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const st = (d: number, l: number): CSSProperties => ({ ["--d" as any]: `${d}s`, ["--l" as any]: `${l}s` });
const isMobile = () => typeof matchMedia !== "undefined" && matchMedia("(max-width:640px)").matches;

function Scatter({ n, cls, glyph, size, dur, top }: { n: number; cls: string; glyph: string; size: [number, number]; dur: [number, number]; top?: [number, number] }) {
  const items = useMemo(() => Array.from({ length: isMobile() ? Math.ceil(n / 2) : n }, () => ({
    left: rnd(0, 100), top: top ? rnd(...top) : 0, s: rnd(...size), d: rnd(...dur), l: -rnd(0, dur[1]) })), []);
  return <div className="deco inset-0 overflow-hidden" aria-hidden>{items.map((i, k) =>
    <span key={k} className={`deco ${cls}`} style={{ left: `${i.left}%`, top: `${i.top}%`, fontSize: i.s, ...st(i.d, i.l) }}>{glyph}</span>)}</div>;
}
export const Petals = () => <Scatter n={12} cls="a-fall" glyph="🌸" size={[12, 22]} dur={[12, 22]} />;
export const Sparkles = () => <Scatter n={14} cls="a-twinkle" glyph="✦" size={[10, 20]} dur={[2, 5]} top={[0, 95]} />;
export const FloatingHearts = () => <Scatter n={6} cls="a-rise" glyph="💗" size={[14, 24]} dur={[7, 12]} top={[70, 100]} />;
export const Blobs = () => (
  <div className="deco inset-0 -z-10 overflow-hidden" aria-hidden>
    <div className="deco a-drift -left-24 -top-24 h-96 w-96 rounded-full bg-baby blur-3xl" style={st(45, 0)} />
    <div className="deco a-drift -bottom-32 -right-20 h-[28rem] w-[28rem] rounded-full bg-lav blur-3xl" style={st(55, 0)} />
    <div className="deco a-drift left-1/2 top-1/3 h-72 w-72 rounded-full bg-bg2 blur-3xl" style={st(65, 0)} />
  </div>
);
/** Decorative sticker: never captures pointer events, hidden from AT. Position via className. */
export const Sticker = ({ src, alt = "", className = "", dur = 6, delay = 0 }: { src: string; alt?: string; className?: string; dur?: number; delay?: number }) => (
  <img src={src} alt={alt} aria-hidden draggable={false} className={`deco a-float w-16 sm:w-24 lg:w-32 ${className}`} style={st(dur, delay)} />
);
