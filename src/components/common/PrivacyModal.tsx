import { useEffect, useRef } from "react";
import { X, ShieldCheck, Lock, EyeOff, Sparkles } from "lucide-react";
import { Button } from "./ui";

interface PrivacyModalProps {
  open: boolean;
  onClose: () => void;
}

export function PrivacyModal({ open, onClose }: PrivacyModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="privacy-title"
      className="fixed inset-0 z-50 grid place-items-center bg-ink/40 p-4 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border-3 border-pink bg-cream p-6 shadow-2xl sm:p-8"
      >
        <button
          onClick={onClose}
          aria-label="Close privacy policy"
          className="absolute right-4 top-4 rounded-full p-2 text-muted hover:bg-baby/40 hover:text-ink transition-colors"
        >
          <X size={20} />
        </button>

        <div className="flex items-center gap-3">
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-baby text-strong">
            <ShieldCheck size={26} />
          </div>
          <div>
            <h2 id="privacy-title" className="font-display text-2xl font-bold text-ink">
              Privacy &amp; Peace of Mind 💗
            </h2>
            <p className="text-xs text-muted">Your smile is safe here. Zero surprises.</p>
          </div>
        </div>

        <div className="mt-6 space-y-4 text-sm leading-relaxed text-ink/90">
          <div className="flex items-start gap-3 rounded-2xl bg-bg p-4 border border-pink/40">
            <Lock className="shrink-0 text-strong mt-0.5" size={20} />
            <div>
              <p className="font-bold text-ink">100% In-Browser &amp; On-Device</p>
              <p className="text-xs text-muted mt-1">
                Both MediaPipe face detection and AI vision embeddings run locally on your device via WebAssembly. Your camera frames never leave your phone or laptop.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-2xl bg-bg p-4 border border-pink/40">
            <EyeOff className="shrink-0 text-strong mt-0.5" size={20} />
            <div>
              <p className="font-bold text-ink">No Tracking, Cookies or Surveillance</p>
              <p className="text-xs text-muted mt-1">
                We do not track your identity, fingerprint your device, or sell advertising. We store no biometric databases.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-2xl bg-bg p-4 border border-pink/40">
            <Sparkles className="shrink-0 text-strong mt-0.5" size={20} />
            <div>
              <p className="font-bold text-ink">Optional Community Gallery Only</p>
              <p className="text-xs text-muted mt-1">
                If (and only if) you choose to upload a saved memory to the optional guestbook, that picture is sent with your consent. You can opt out or delete it anytime.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <Button onClick={onClose}>GOT IT, CUTIE! 🎀</Button>
        </div>
      </div>
    </div>
  );
}
