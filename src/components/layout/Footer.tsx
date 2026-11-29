import { useState } from "react";
import { art } from "../decorations/art";
import { useReducedMotion, setInAppReducedMotion } from "../../hooks/useReducedMotion";
import { PrivacyModal } from "../common/PrivacyModal";

export function Footer() {
  const reducedMotion = useReducedMotion();
  const [privacyOpen, setPrivacyOpen] = useState(false);

  const toggleMotion = () => {
    setInAppReducedMotion(!reducedMotion);
  };

  return (
    <>
      <footer className="relative z-10 px-5 pb-10 pt-4 text-center">
        <div className="mx-auto flex max-w-md flex-col items-center gap-2.5">
          <img src={art("laugh")} alt="" aria-hidden className="a-float w-12" />
          <p className="font-display text-base font-bold text-ink">Made with 💗 &amp; anime magic</p>
          
          <div className="flex items-center gap-3 text-xs font-bold my-1">
            <button
              onClick={toggleMotion}
              className="rounded-full bg-cream border border-pink px-3 py-1 text-ink shadow-xs hover:bg-baby/50 transition-colors focus-visible:outline-2 focus-visible:outline-strong"
              aria-pressed={reducedMotion}
            >
              {reducedMotion ? "✨ Animations: OFF" : "🎀 Animations: ON"}
            </button>
            <span className="text-muted">·</span>
            <button
              onClick={() => setPrivacyOpen(true)}
              className="rounded-full underline text-muted hover:text-strong transition-colors focus-visible:outline-2 focus-visible:outline-strong"
            >
              Privacy Policy 🔒
            </button>
          </div>

          <p className="text-xs text-muted/80">
            Pookie Match · Fan entertainment project
          </p>
        </div>
      </footer>
      <PrivacyModal open={privacyOpen} onClose={() => setPrivacyOpen(false)} />
    </>
  );
}
