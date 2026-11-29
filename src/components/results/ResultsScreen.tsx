import { useApp } from "../../state/AppContext";
import { CHARACTERS } from "../../data/characters";
import { getCharacterName } from "../../data/characterNames";
import { art } from "../decorations/art";
import { ActionBar } from "./ActionBar";
import { ConsentPanel } from "./ConsentPanel";
import { Card, Pill } from "../common/ui";
import { displayScore, relativeShares } from "../../utils/scoring";
import { ScoreBar } from "./ResultParts";

export function ResultsScreen() {
  const { state } = useApp();
  const r = state.result!;
  const ranked = Object.entries(r.scores).sort((a, b) => b[1].adjusted - a[1].adjusted);
  const shares = Object.fromEntries(ranked.map(([id], i) => [id, relativeShares(ranked.map(([, s]) => s.adjusted))[i]]));
  const char = (id: string) => CHARACTERS.find((c) => c.id === id)!;
  const [top, ...rest] = ranked,
    tc = char(top[0]);
  const winnerImg = r.winnerImage || top[1].bestImage || art(tc.id);
  const winnerName = r.winnerName || top[1].characterName || getCharacterName(winnerImg, tc.id);

  return (
    <div className="flex w-full flex-col items-center gap-5 py-8">
      <Card className="w-full text-center">
        <Pill>🏆 BEST MATCH</Pill>
        
        {/* Closest matching character's actual image */}
        <div className="mx-auto my-3 flex flex-col items-center">
          <img src={winnerImg} alt={winnerName} className="h-44 w-44 sm:h-52 sm:w-52 object-contain rounded-2xl drop-shadow-md" />
        </div>

        <h1 className="font-display text-4xl font-bold uppercase" style={{ color: tc.color }}>
          {winnerName}
        </h1>
        <p className="mt-1 font-display text-base font-bold text-muted">
          Your face matches with {winnerName} from {tc.name} ({tc.japaneseName})
        </p>
        <p className="mt-2 font-display text-xl font-bold">
          {displayScore(top[1].raw)}% <span className="text-base text-muted">visual similarity</span>
        </p>
        <p className="mt-1 text-xs font-bold text-muted">
          Closest match among {r.totalCharactersCompared ?? 25} characters across all 3 cartoons
        </p>
        <p className="mt-2 text-muted">{tc.description}</p>
        <div className="mt-4">
          <ScoreBar value={shares[top[0]]} color={tc.color} />
        </div>
      </Card>
      <div className="grid w-full grid-cols-2 gap-3">
        {rest.map(([id, s], i) => {
          const c = char(id);
          const runnerImg = s.bestImage || art(id);
          const runnerName = s.characterName || getCharacterName(runnerImg, id);
          return (
            <Card key={id} className="!p-4 text-center">
              <img src={runnerImg} alt={runnerName} className="mx-auto h-24 w-24 object-contain rounded-xl" />
              <h2 className="font-display text-lg font-bold">{runnerName}</h2>
              <p className="text-xs font-bold text-muted mb-0.5">from {c.name}</p>
              <p className="text-[11px] font-semibold text-muted/70 mb-1">Closest in {c.name}</p>
              <p className="mb-2 text-sm text-muted">{displayScore(s.raw)}% visual similarity</p>
              <ScoreBar value={shares[id]} color={c.color} delay={0.5 + i * 0.15} />
            </Card>
          );
        })}
      </div>
      <ActionBar />
      {/* <ConsentPanel /> */}
    </div>
  );
}
