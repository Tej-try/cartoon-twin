import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { useApp } from "../../state/AppContext";
import { Blobs, Petals, Sparkles } from "../decorations/Decor";
import { Button, Card } from "../common/ui";
import { Footer } from "./Footer";
import { useEffect } from "react";
import { useAutoUpload } from "../../hooks/useAutoUpload";
import { Landing } from "../landing/Landing";
import { PermissionCard } from "../camera/PermissionCard";
import { CameraScreen } from "../camera/CameraScreen";
import { RevealSequence } from "../results/RevealSequence";
import { ResultsScreen } from "../results/ResultsScreen";
import { ProcessingRunner } from "../processing/ProcessingRunner";
import type { Phase } from "../../state/machine";

// Phases that share one persistent <video>/stream (one key → no remount between them)
const CAM = new Set<Phase>(["CAMERA_STARTING", "CAMERA_ERROR", "SCAN_WAITING", "SCAN_FACE_DETECTED", "SCAN_COUNTDOWN", "SCAN_CAPTURING"]);

function Screen() {
  const { state, dispatch } = useApp();
  const p = state.phase;
  if (p === "WELCOME") return <Landing />;
  if (p === "CAMERA_PERMISSION") return <div className="w-full max-w-xl"><PermissionCard /></div>;
  if (CAM.has(p)) return <div className="w-full max-w-xl"><CameraScreen /></div>;
  if (p === "PROCESSING") return <div className="w-full max-w-xl"><ProcessingRunner /></div>;
  if (p === "REVEAL" && state.result) return <div className="w-full max-w-xl"><RevealSequence /></div>;
  if (p === "RESULTS" && state.result) return <div className="w-full max-w-xl"><ResultsScreen /></div>;
  return (
    <Card className="w-full max-w-xl text-center">
      <h1 className="my-4 font-display text-3xl font-bold">Something went wrong 🥺</h1>
      {state.message && <p className="mb-3 text-sm text-muted">{state.message}</p>}
      <Button onClick={() => dispatch({ type: "RESET" })}>START OVER</Button>
    </Card>
  );
}

export function AppShell() {
  const { state } = useApp();
  useAutoUpload(); // 🔄 Background upload starts at REVEAL phase automatically
  useEffect(() => { // pause ambient CSS animations while the tab is hidden
    const f = () => document.documentElement.classList.toggle("ambient-paused", document.hidden);
    document.addEventListener("visibilitychange", f); return () => document.removeEventListener("visibilitychange", f);
  }, []);
  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-dvh overflow-hidden">
        <Blobs /><Petals /><Sparkles />
        <AnimatePresence mode="wait">
          <motion.main key={CAM.has(state.phase) ? "cam" : state.phase} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.35 }} className="relative mx-auto grid min-h-dvh w-full place-items-center px-5">
            <Screen />
          </motion.main>
        </AnimatePresence>
        <Footer />
      </div>
    </MotionConfig>
  );
}
