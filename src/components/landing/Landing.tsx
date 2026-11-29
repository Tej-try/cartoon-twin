import { motion, type Variants } from "framer-motion";
import { useApp } from "../../state/AppContext";
import { Button, Card, Pill } from "../common/ui";
import { Sticker, FloatingHearts } from "../decorations/Decor";
import { art } from "../decorations/art";
import { CHARACTERS } from "../../data/characters";

const box: Variants = { hidden: {}, show: { transition: { staggerChildren: 0.12, delayChildren: 0.15 } } };
const rise: Variants = { hidden: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 110, damping: 16 } } };
const pop: Variants = { hidden: { opacity: 0, scale: 0 }, show: { opacity: 1, scale: 1, transition: { type: "spring", stiffness: 260, damping: 12, delay: 0.5 } } };

export function Landing() {
  const { dispatch } = useApp();
  return (
    <>
      <FloatingHearts />
      {/* Decorative stickers live at the screen edges, never over content (pointer-events:none via .deco) */}
      <motion.div variants={pop} initial="hidden" animate="show" aria-hidden>
        <Sticker src={art("wave")} className="left-1 top-2 !w-14 sm:left-6 sm:top-6 sm:!w-24 lg:!w-32" />
        <Sticker src={art("dance")} className="right-1 top-2 !w-14 sm:right-6 sm:top-6 sm:!w-24 lg:!w-32" dur={7} delay={-2} />
        <Sticker src={art("run")} className="bottom-3 left-1 hidden sm:block sm:left-6 lg:!w-28" dur={5} delay={-1} />
        <Sticker src={art("laugh")} className="bottom-3 right-1 hidden sm:block sm:right-6 lg:!w-28" dur={8} delay={-3} />
      </motion.div>

      <motion.section variants={box} initial="hidden" animate="show" className="relative z-10 mx-auto flex w-full max-w-2xl flex-col items-center gap-5 px-2 py-20 text-center sm:py-16">
        <motion.div variants={rise} className="relative rounded-2xl border-2 border-pink bg-cream px-4 py-1.5 text-xs font-bold shadow-xs">
          Find your twin in seconds ✨
          <span aria-hidden className="absolute -bottom-2 left-1/2 h-2.5 w-2.5 -translate-x-1/2 rotate-45 border-b-2 border-r-2 border-pink bg-cream" />
        </motion.div>
        <motion.h1 variants={rise} className="font-display text-5xl font-bold leading-tight sm:text-6xl lg:text-7xl">
          Who's Your Cartoon Twin? 💗
        </motion.h1>
        <motion.p variants={rise} className="max-w-md font-display text-lg text-strong sm:text-xl">
          Quick AI camera match with your favorite childhood characters.
        </motion.p>
        <motion.div variants={rise} className="pt-2">
          <Button className="animate-none !px-10 !py-4 !text-xl" onClick={() => dispatch({ type: "START" })}>
            FIND MY CARTOON TWIN
          </Button>
        </motion.div>
        <motion.div variants={rise} className="w-full max-w-sm pt-4">
          <Card className="!p-4">
            <p className="mb-3 text-xs font-bold uppercase tracking-wider text-muted">Your possible twins</p>
            <ul className="flex justify-around">
              {CHARACTERS.map((c, i) => (
                <li key={c.id} className="flex flex-col items-center gap-1">
                  <img src={art(c.id)} alt="" className="a-float h-16 w-16 object-contain rounded-xl" style={{ ["--d" as any]: `${5 + i}s`, ["--l" as any]: `${-i}s` }} />
                  <Pill>{c.name}</Pill>
                </li>
              ))}
            </ul>
          </Card>
        </motion.div>
      </motion.section>
    </>
  );
}
