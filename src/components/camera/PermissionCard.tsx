import { Camera, Lock } from "lucide-react";
import { useApp } from "../../state/AppContext";
import { Button } from "../common/ui";

export function PermissionCard() {
  const { dispatch } = useApp();
  return (
    <div className="flex flex-col items-center gap-6 py-10 text-center max-w-md mx-auto">
      <div className="a-float grid h-24 w-24 place-items-center rounded-[2rem] border-4 border-pink bg-baby shadow-lg" aria-hidden>
        <Camera size={44} className="text-strong" strokeWidth={2.2} />
      </div>
      <div>
        <h1 className="font-display text-3xl font-bold sm:text-4xl">Ready for your scan? 📸</h1>
        <p className="mt-2 text-muted">Start your camera to find your cartoon twin in seconds.</p>
      </div>

      {/* <div className="flex items-center justify-center gap-2 rounded-full border border-pink/30 bg-white/70 px-4 py-2 text-xs font-semibold text-muted shadow-xs">
        <Lock size={14} className="text-pink shrink-0" />
        <span>100% Private · On-Device Scan · No Photos Saved</span>
      </div> */}

      <Button className="!px-10 !py-3.5 !text-lg" onClick={() => dispatch({ type: "REQUEST_CAMERA" })}>
        START 
      </Button>
    </div>
  );
}
