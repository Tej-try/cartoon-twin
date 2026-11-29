import { Blobs, Petals, Sparkles, FloatingHearts, Sticker } from "./components/decorations/Decor";
import { Button, Pill, Card } from "./components/common/ui";
const demo = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Ccircle cx='50' cy='50' r='44' fill='%23FFD1E2' stroke='%23FF8FB8' stroke-width='4'/%3E%3Ctext x='50' y='62' font-size='40' text-anchor='middle'%3E🎀%3C/text%3E%3C/svg%3E";
export default function Gallery() {
  return (
    <main className="relative mx-auto min-h-dvh max-w-3xl px-5 py-16">
      <Blobs /><Petals /><Sparkles /><FloatingHearts />
      <Sticker src={demo} className="left-2 top-4" /><Sticker src={demo} className="right-2 top-10" dur={8} delay={-2} />
      <h1 className="text-center font-display text-4xl font-bold sm:text-6xl">Pookie Match 💗<br /><span className="text-xl text-muted">design system</span></h1>
      <div className="relative mt-12 grid gap-6">
        <Card><h2 className="mb-3 font-display text-2xl">Buttons & pills</h2>
          <div className="flex flex-wrap items-center gap-4"><Button>FIND MY CARTOON TWIN</Button><Pill>Just for fun</Pill><Pill>Takes seconds</Pill></div></Card>
        <Card><h2 className="mb-3 font-display text-2xl">Palette</h2>
          <div className="flex flex-wrap gap-2">{["bg","bg2","pink","strong","baby","lav","cream","ink","muted"].map(c =>
            <div key={c} className={`flex h-14 w-20 items-end rounded-xl border border-pink/40 bg-${c} p-1 text-xs ${["strong","ink","muted"].includes(c) ? "text-cream" : ""}`}>{c}</div>)}</div></Card>
        <Card><h2 className="font-display text-2xl">Body text</h2><p className="text-muted">Small copy uses darkened muted #8A5F78 for AA contrast.</p></Card>
      </div>
    </main>
  );
}
