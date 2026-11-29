import { useState } from "react";
import { CHARACTERS } from "../../data/characters";
import { getAdapter, getReferenceEmbeddings, warmup, MODEL_ID } from "../../services/embeddingService";
import { rank, selfTest, type Ranked } from "../../services/similarityService";
import { BASELINES } from "../../data/baselines";

/** /?dev=validate : check that rankings are sensible BEFORE trusting the UI. */
export default function Validate() {
  const [log, setLog] = useState("idle"); const [rows, setRows] = useState<{ name: string; r: Ranked[] }[]>([]);
  const [self, setSelf] = useState<any>(null); const [base, setBase] = useState("");
  const refsP = async () => { await warmup(); return getReferenceEmbeddings(CHARACTERS, (p) => setLog(`refs ${p.done}/${p.total} ${p.label ?? ""}`)); };

  const runSelf = async () => { try { setSelf(selfTest(await refsP())); setLog("done"); } catch (e: any) { setLog(e.message); } };
  const runFiles = async (files: FileList | null) => {
    if (!files) return;
    try {
      const refs = await refsP(), out: typeof rows = [];
      for (const f of Array.from(files)) { setLog(`embedding ${f.name}`); out.push({ name: f.name, r: rank([await getAdapter().embed(f)], refs) }); }
      setRows(out);
      const raws: Record<string, number[]> = {}; out.forEach(({ r }) => r.forEach((x) => (raws[x.id] ??= []).push(x.raw)));
      setBase(JSON.stringify(Object.fromEntries(Object.entries(raws).map(([k, v]) => [k, +(v.reduce((a, b) => a + b, 0) / v.length).toFixed(4)])), null, 1));
      setLog("done");
    } catch (e: any) { setLog(e.message); }
  };
  const wins: Record<string, number> = {}; rows.forEach(({ r }) => (wins[r[0].id] = (wins[r[0].id] ?? 0) + 1));

  return (
    <main className="mx-auto max-w-3xl space-y-4 p-5 font-mono text-sm">
      <h1 className="font-display text-2xl font-bold">Validate · {MODEL_ID}</h1>
      <p>Status: {log}</p>
      <button className="rounded-full bg-strong px-4 py-2 text-cream" onClick={runSelf}>Self-reference test (leave-one-out)</button>
      {self && <pre>{`accuracy ${(self.accuracy * 100).toFixed(0)}% (${self.correct}/${self.total})\n` + JSON.stringify(self.per)}</pre>}
      <label className="block">Upload face photos (a varied set of people):
        <input type="file" accept="image/*" multiple onChange={(e) => runFiles(e.target.files)} className="block" /></label>
      {rows.length > 0 && <>
        <p>Winner distribution (should vary across people): {JSON.stringify(wins)}</p>
        <table className="w-full border-collapse"><thead><tr><th align="left">file</th>{CHARACTERS.map((c) => <th key={c.id}>{c.id} raw</th>)}<th>winner</th></tr></thead>
          <tbody>{rows.map(({ name, r }) => <tr key={name}><td>{name}</td>
            {CHARACTERS.map((c) => <td key={c.id} align="center">{r.find((x) => x.id === c.id)!.raw.toFixed(3)}</td>)}<td align="center">{r[0].id}</td></tr>)}</tbody></table>
        <p>Baselines (mean raw over these uploads, paste into data/baselines.ts; use a neutral set of ~30):</p><pre>{base}</pre>
        <p>Current baselines: {JSON.stringify(BASELINES)}</p></>}
    </main>
  );
}
