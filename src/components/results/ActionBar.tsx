import { useRef, useState } from "react";
import { Download, Share2 } from "lucide-react";
import { useApp } from "../../state/AppContext";
import { CHARACTERS } from "../../data/characters";
import { getCharacterName } from "../../data/characterNames";
import { art } from "../decorations/art";
import { Button } from "../common/ui";
import { displayScore } from "../../utils/scoring";
import { download, makePng, share } from "../../services/shareService";
import { getActiveStream } from "../../services/cameraService";

/** Off-screen, face-free card used for Save/Share. */
const ShareCard = ({
  id,
  score,
  winnerImage,
  winnerName,
  innerRef,
}: {
  id: string;
  score: number;
  winnerImage: string;
  winnerName: string;
  innerRef: React.Ref<HTMLDivElement>;
}) => {
  const c = CHARACTERS.find((x) => x.id === id)!;
  return (
    <div aria-hidden className="pointer-events-none fixed -left-[9999px] top-0">
      <div
        ref={innerRef}
        style={{
          width: 540,
          height: 675,
          background: `linear-gradient(160deg,#FFF0F6,${c.color}44)`,
          fontFamily: "Fredoka, sans-serif",
          color: "#633B53",
        }}
        className="flex flex-col items-center justify-center gap-3 p-10 text-center"
      >
        <p style={{ fontSize: 22, fontWeight: 700 }}>YOUR FACE MATCHES WITH…</p>
        <img
          src={winnerImage || art(id)}
          alt=""
          style={{ width: 260, height: 260, objectFit: "contain", borderRadius: 20 }}
        />
        <p style={{ fontSize: 44, fontWeight: 700, color: c.color, textTransform: "uppercase" }}>{winnerName}! 💗</p>
        <p style={{ fontSize: 20, color: "#8A5F78" }}>From Cartoon: {c.name}</p>
        <p style={{ fontSize: 28, fontWeight: 700 }}>{score}% visual similarity</p>
        <p style={{ fontSize: 15, marginTop: 18, color: "#8A5F78" }}>Pookie Match 🎀 · Find your cartoon twin</p>
      </div>
    </div>
  );
};

export function ActionBar() {
  const { state, dispatch } = useApp();
  const r = state.result!,
    c = CHARACTERS.find((x) => x.id === r.winner)!,
    score = displayScore(r.scores[r.winner].raw);
  const card = useRef<HTMLDivElement>(null);
  const [msg, setMsg] = useState(""),
    [busy, setBusy] = useState(false);
  const winnerImg = r.winnerImage || r.scores[r.winner]?.bestImage || art(r.winner);
  const winnerName = r.winnerName || r.scores[r.winner]?.characterName || getCharacterName(winnerImg, r.winner);
  const run = async (f: () => Promise<string | void>) => {
    setBusy(true);
    try {
      setMsg((await f()) || "");
    } catch (e: any) {
      setMsg(e?.message ?? "Something went wrong");
    }
    setBusy(false);
  };

  const handleScanAgain = () => {
    const hasLiveStream = !!getActiveStream();
    dispatch({ type: "RESET", streamAlive: hasLiveStream });
  };

  return (
    <div className="flex w-full flex-col items-center gap-3">
      <ShareCard id={r.winner} score={score} winnerImage={winnerImg} winnerName={winnerName} innerRef={card} />
      <div className="flex flex-wrap justify-center gap-3">
        <Button onClick={handleScanAgain}>SCAN AGAIN 💗</Button>
        <Button disabled={busy} className="!bg-lav !text-ink !shadow-none" onClick={() => run(() => share(card.current!, c.name, score))}>
          <Share2 className="mr-2 inline" size={18} />
          SHARE MY RESULT
        </Button>
        <Button
          disabled={busy}
          className="!bg-lav !text-ink !shadow-none"
          onClick={() =>
            run(async () => {
              download(await makePng(card.current!));
              return "Saved! 💗";
            })
          }
        >
          <Download className="mr-2 inline" size={18} />
          SAVE RESULT
        </Button>
      </div>
      <p role="status" className="min-h-5 text-sm font-bold text-strong">
        {msg}
      </p>
    </div>
  );
}
