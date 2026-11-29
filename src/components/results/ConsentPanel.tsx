import { useEffect, useState } from "react";
import { useApp } from "../../state/AppContext";
import { Card, Button } from "../common/ui";
import {
  uploadsEnabled,
  uploadSession,
} from "../../services/uploadService";
import {
  getUploadStatus,
  subscribeUploadStatus,
  type UploadStatus,
} from "../../hooks/useAutoUpload";

export function ConsentPanel() {
  const { state } = useApp();

  // Subscribe to the shared upload status set by useAutoUpload
  const [status, setStatus] = useState<UploadStatus>(getUploadStatus);

  useEffect(() => subscribeUploadStatus(setStatus), []);

  if (!uploadsEnabled || !state.result) return null;

  const frameCount = state.frames.length;

  // Manual retry (only shown on failure)
  const retry = async () => {
    if (!state.result) return;
    setStatus("uploading");
    const r = state.result;
    const sessionId = state.frames[0]?.sessionId ?? crypto.randomUUID();
    const charLabel  = r.winnerName ? `${r.winnerName} (${r.winner})` : r.winner;
    const res = await uploadSession({
      sessionId,
      character: charLabel,
      modelId: r.modelId,
      scores: Object.fromEntries(
        Object.entries(r.scores).map(([k, v]) => [k, v.raw])
      ),
      frames: state.frames.map((f) => f.blob),
    });
    setStatus(res.ok ? "done" : "failed");
  };

  return (
    <Card className="w-full !p-4 text-center">
      <h2 className="mb-1 font-display text-lg font-bold">☁️ Google Drive Backup</h2>

      {status === "idle" && (
        <p className="text-sm text-muted">Preparing upload…</p>
      )}

      {status === "uploading" && (
        <p className="text-sm font-bold text-muted animate-pulse">
          📤 Saving {frameCount} scan photos to Google Drive…
        </p>
      )}

      {status === "done" && (
        <div role="status" className="rounded-xl bg-baby/40 p-3">
          <p className="font-bold text-strong">
            ✓ All {frameCount} photos auto-saved to Google Drive! 💗
          </p>
        </div>
      )}

      {status === "failed" && (
        <div className="flex flex-col items-center gap-2">
          <p role="alert" className="text-xs text-strong">
            Upload failed — check your connection.
          </p>
          <Button className="!min-h-9 !px-5 !text-xs" onClick={retry}>
            RETRY UPLOAD
          </Button>
        </div>
      )}
    </Card>
  );
}
