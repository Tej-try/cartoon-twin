import { toBlob } from "html-to-image";
import { summaryText } from "../utils/sessionUtils";

/** Renders the (face-free) ShareCard node to a PNG. */
export async function makePng(node: HTMLElement) {
  await document.fonts?.ready;
  const b = await toBlob(node, { pixelRatio: 2, cacheBust: true, backgroundColor: "#FFF0F6" });
  if (!b) throw new Error("Couldn't render the image");
  return b;
}
export function download(blob: Blob, name = "pookie-match-result.png") {
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
/** Web Share (with image if supported) → text share → clipboard fallback. Returns a friendly status. */
export async function share(node: HTMLElement, name: string, score: number): Promise<string> {
  const text = summaryText(name, score), title = "Pookie Match 💗";
  try {
    const file = new File([await makePng(node)], "pookie-match-result.png", { type: "image/png" });
    if (navigator.canShare?.({ files: [file] })) { await navigator.share({ title, text, files: [file] }); return "Shared! 💗"; }
  } catch (e: any) { if (e?.name === "AbortError") return ""; /* else fall through */ }
  try {
    if (navigator.share) { await navigator.share({ title, text, url: location.origin }); return "Shared! 💗"; }
  } catch (e: any) { if (e?.name === "AbortError") return ""; }
  try { await navigator.clipboard.writeText(`${text} ${location.origin}`); return "Result copied to clipboard 📋"; }
  catch { return "Sharing isn't available here. Try Save instead!"; }
}
