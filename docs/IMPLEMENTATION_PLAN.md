# 🎀 POOKIE MATCH: End-to-End Prompt + Implementation Plan

A start-to-finish plan for building **Pookie Match**, a kawaii, in-browser "which cartoon do you look like?" experience (Shinchan / Doraemon / Ninja Hattori) using React, Vite, Tailwind, Framer Motion, MediaPipe and Transformers.js.

> Your original spec was cut off at the state-machine section (`CAMERA_PERMISSI…`). This plan completes it (see §4) and fills in the remaining sections (testing, deployment, acceptance criteria).

---

## 0. How to use this document

1. Work **phase by phase** (§3). Each phase has a goal, tasks, a **copy-paste prompt** for your AI coding assistant, and a **Definition of Done**.
2. Do not skip to the pretty parts. Build the **engine first (Phases 2–5)** and prove it ranks sensibly, then skin it.
3. Commit after each phase.

---

## 1. Product summary

| Item | Decision |
|---|---|
| Type | Entertainment web app, **not** identity recognition or biometrics |
| Runtime | 100% client-side by default; optional Google Apps Script upload **only with explicit consent** |
| Face detection | MediaPipe Tasks Vision `FaceDetector` (BlazeFace short-range) |
| Embeddings | Transformers.js, CLIP vision encoder (`Xenova/clip-vit-base-patch32`), swappable via adapter |
| Similarity | Cosine similarity, aggregated per character (documented in §6) |
| UI | React + Vite + Tailwind + Framer Motion + Lucide |
| Export | `html-to-image` for result card, Web Share API with clipboard fallback |

### Honesty rules (non-negotiable)
- Never fake or randomize scores. If the model fails to load, show an error.
- Scores are **"visual similarity"**, not probabilities and not facial-resemblance science.
- No raw face image is saved, shared, or uploaded without explicit opt-in.
- Footer/result disclaimer: *"This is an AI-powered entertainment result, not a scientific facial resemblance measurement."*

### Asset and IP note
Shinchan, Doraemon and Ninja Hattori are copyrighted characters. Before publishing, use assets you have rights to use (licensed, official press kits where permitted, or original fan-style illustrations clearly marked as such), keep the site non-commercial, and add a disclaimer that it is unaffiliated. Keep `public/assets/` paths config-driven so you can swap art without code changes.

---

## 2. Project setup

```bash
npm create vite@latest pookie-match -- --template react-ts
cd pookie-match
npm i framer-motion lucide-react @mediapipe/tasks-vision @huggingface/transformers html-to-image canvas-confetti
npm i -D tailwindcss @tailwindcss/vite
```

`vite.config.ts`
```ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  optimizeDeps: { exclude: ['@huggingface/transformers'] },
  worker: { format: 'es' },
});
```

`.env.example`
```
VITE_GOOGLE_APPS_SCRIPT_URL=
VITE_DELETION_CONTACT=hello@example.com
```

Fonts (in `index.html`): Fredoka (display), Nunito (body), Zen Maru Gothic (Japanese).

### Folder structure
```
src/
  components/
    layout/        AppShell, SectionTransition, Footer
    landing/       Hero, CharacterPreviewCard, SpeechBubble
    camera/        PermissionCard, CameraError
    scanner/       ScannerFrame, CountdownRing, ShutterFlash, FrameGallery, StatusLabel
    processing/    ProcessingScreen, CharacterOrbit
    results/       RevealSequence, ResultCard, MiniCard, ScoreBar, ConsentPanel, ActionBar
    decorations/   Petals, Sparkles, FloatingHearts, Sticker, Blobs, Bows
    common/        Button, Pill, Disclaimer
  hooks/           useCamera, useFaceDetection, useScanner, useReducedMotion
  services/        cameraService, faceDetectionService, captureService,
                   embeddingService, similarityService, uploadService
  data/            characters.ts, referenceImages.ts
  state/           machine.ts (reducer), AppContext.tsx
  styles/          theme.css, animations.css
  utils/           imageProcessing.ts, cosineSimilarity.ts, sessionUtils.ts
  App.tsx  main.tsx
public/
  assets/characters/{shinchan,doraemon,hattori}/ref-01.jpg … ref-08.jpg, hero.png, sticker-*.webp
  models/blaze_face_short_range.tflite   (self-host to avoid CDN dependence)
```

---

## 3. Phased plan with prompts

### Phase 1: Design system and shell
**Goal:** theme tokens, fonts, ambient world, reusable primitives.

Tasks
- Tailwind theme tokens: `bg #FFF0F6`, `bg2 #FFE0ED`, `pink #FF8FB8`, `pink-strong #F45F9A`, `baby #FFD1E2`, `lavender #E9DDFE`, `cream #FFFBFD`, `text #633B53`, `muted #A17A91`.
- Components: `Button` (hover scale 1.05, tap 0.96, glow, `focus-visible` ring), `Pill`, `Card` (rounded-3xl, dotted border, soft shadow).
- Ambient layer: `Petals` (CSS keyframes, ~12 on desktop, ~6 on mobile), `Sparkles`, `FloatingHearts`, `Blobs`.
- `Sticker` component: `position:absolute; pointer-events:none; aria-hidden`, randomized `animation-duration/delay`, takes a `placement` prop with responsive offsets.
- `useReducedMotion` hook; global CSS `@media (prefers-reduced-motion: reduce)` disables ambient loops and swaps Framer springs for fades.

**Prompt 1**
```
Act as a senior frontend engineer and anime-inspired art director. In the Vite + React + TS +
Tailwind project, build the design system for "Pookie Match": theme tokens (palette given),
Fredoka/Nunito/Zen Maru Gothic fonts, Button/Pill/Card primitives, and decorative components
(Petals, Sparkles, FloatingHearts, Blobs, Bows, Sticker). Decorations must be
pointer-events:none, aria-hidden, never overlap content, and respect prefers-reduced-motion.
Use CSS keyframes for ambient loops and Framer Motion only for UI transitions. Provide a
/dev/gallery route showing every primitive at 360, 390, 430 and desktop widths.
```
**Done when:** gallery looks cohesive, no horizontal scroll at 360px, reduced-motion verified.

---

### Phase 2: State machine and app skeleton
**Goal:** a typed reducer driving every screen.

### Phase 3: Camera and face detection
**Goal:** real camera, real detection, stable-face gating.

### Phase 4: Scanner, countdown, multi-frame capture
**Goal:** 5–8 distinct, valid, cropped frames over ~2.5 s.

### Phase 5: Embedding engine and similarity (build and *validate* before UI polish)
**Goal:** real CLIP embeddings, cached references, honest ranking.

### Phase 6: Landing, permission, processing screens
### Phase 7: Cinematic reveal and result cards
### Phase 8: Share, save, optional upload
### Phase 9: Responsive QA, accessibility, performance
### Phase 10: Deploy

Each is detailed below.

---

## 4. Application state machine (completed)

```ts
// state/machine.ts
export type Phase =
  | 'WELCOME'
  | 'CAMERA_PERMISSION'   // explainer + "ENABLE MY CAMERA"
  | 'CAMERA_STARTING'     // getUserMedia + model warm-up
  | 'CAMERA_ERROR'        // denied / none / in-use / unsupported / init-failed
  | 'SCAN_WAITING'        // no stable face
  | 'SCAN_FACE_DETECTED'  // face present, stability timer running
  | 'SCAN_COUNTDOWN'      // 3-2-1
  | 'SCAN_CAPTURING'      // 2-3 s, 5-8 frames
  | 'PROCESSING'          // embeddings + similarity
  | 'REVEAL'              // cinematic sequence
  | 'RESULTS'             // detail cards + actions
  | 'FATAL_ERROR';        // model failed etc.

export type Action =
  | { type: 'START' }
  | { type: 'REQUEST_CAMERA' }
  | { type: 'CAMERA_READY' }
  | { type: 'CAMERA_FAILED'; reason: CameraErrorReason }
  | { type: 'FACE_FOUND' }
  | { type: 'FACE_LOST' }
  | { type: 'STABLE' }                     // face stable ≥ 800 ms
  | { type: 'COUNTDOWN_DONE' }
  | { type: 'FRAME_ACCEPTED'; frame: CapturedFrame }
  | { type: 'CAPTURE_DONE' }
  | { type: 'CAPTURE_ABORTED' }            // face lost / timeout
  | { type: 'ANALYSIS_DONE'; result: MatchResult }
  | { type: 'ANALYSIS_FAILED'; message: string }
  | { type: 'REVEAL_DONE' }
  | { type: 'RESET' };

export interface State {
  phase: Phase;
  frames: CapturedFrame[];      // in-memory only, cleared on RESET
  result?: MatchResult;
  cameraError?: CameraErrorReason;
  message?: string;
}
```

Allowed transitions
```
WELCOME → CAMERA_PERMISSION → CAMERA_STARTING → SCAN_WAITING ⇄ SCAN_FACE_DETECTED
SCAN_FACE_DETECTED → SCAN_COUNTDOWN → SCAN_CAPTURING → PROCESSING → REVEAL → RESULTS
SCAN_COUNTDOWN | SCAN_CAPTURING --FACE_LOST/ABORT--> SCAN_WAITING
any camera step --failure--> CAMERA_ERROR --retry--> CAMERA_STARTING
PROCESSING --failure--> FATAL_ERROR
RESULTS --RESET--> SCAN_WAITING (camera stays alive) or CAMERA_PERMISSION (if stream stopped)
```

**Prompt 2**
```
Implement src/state/machine.ts as a pure reducer with exhaustive TypeScript types and a
transition table; ignore illegal actions. Add AppContext with useReducer, and an <AppShell>
using AnimatePresence mode="wait" to render a screen per phase with a shared fade/slide
transition. Add unit tests (Vitest) for every legal and a sample of illegal transitions,
and verify RESET clears frames and result.
```
**Done when:** tests pass; each phase renders a placeholder screen.

---

## 5. Engineering details by phase

### Phase 3: Camera and face detection

`services/cameraService.ts`
```ts
export type CameraErrorReason =
  | 'unsupported' | 'denied' | 'not-found' | 'in-use' | 'insecure-context' | 'init-failed';

export async function startCamera(facingMode: 'user' | 'environment' = 'user') {
  if (!window.isSecureContext) throw { reason: 'insecure-context' };
  if (!navigator.mediaDevices?.getUserMedia) throw { reason: 'unsupported' };
  try {
    return await navigator.mediaDevices.getUserMedia({
      video: { facingMode, width: { ideal: 1280 }, height: { ideal: 720 } },
      audio: false,
    });
  } catch (e: any) {
    const map: Record<string, CameraErrorReason> = {
      NotAllowedError: 'denied', SecurityError: 'denied',
      NotFoundError: 'not-found', OverconstrainedError: 'not-found',
      NotReadableError: 'in-use', AbortError: 'in-use',
    };
    throw { reason: map[e?.name] ?? 'init-failed' };
  }
}
export const stopCamera = (s?: MediaStream | null) => s?.getTracks().forEach(t => t.stop());
```

`services/faceDetectionService.ts`
```ts
import { FaceDetector, FilesetResolver } from '@mediapipe/tasks-vision';

let detector: FaceDetector | null = null;

export async function getDetector() {
  if (detector) return detector;
  const fileset = await FilesetResolver.forVisionTasks(
    'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm' // pin version; or self-host
  );
  detector = await FaceDetector.createFromOptions(fileset, {
    baseOptions: { modelAssetPath: '/models/blaze_face_short_range.tflite', delegate: 'GPU' },
    runningMode: 'VIDEO',
    minDetectionConfidence: 0.6,
  });
  return detector;
}

export function detect(video: HTMLVideoElement, ts: number) {
  return detector!.detectForVideo(video, ts).detections; // boundingBox: {originX, originY, width, height}
}
```

`hooks/useFaceDetection.ts`: run a `requestVideoFrameCallback` (fallback `requestAnimationFrame`) loop, **throttled to ~15 fps**, writing the latest detection to a `ref` (not React state) and only dispatching `FACE_FOUND` / `FACE_LOST` on changes (debounced) to avoid re-renders.

Face-quality gate (`isGoodFace`)
- Exactly **one** face (if several, use the largest, or ask for one person).
- Box width ≥ **25 %** of video width and height ≥ 25 % of video height.
- Box fully inside frame with ≥ 3 % margin.
- Confidence ≥ 0.7.
- Box center within the central ~60 % region.
- Stability: center moves < 4 % of frame width between samples for ≥ **800 ms** → `STABLE`.

**Prompt 3**
```
Implement cameraService, faceDetectionService and hooks useCamera/useFaceDetection per spec.
Handle denied, no camera, in-use, unsupported, insecure-context and init failure with friendly
kawaii copy and a Retry button. Request camera ONLY after the user clicks ENABLE MY CAMERA.
Stop all tracks on unmount/reset. Mirror preview via CSS scaleX(-1) (not the capture canvas).
Detection loop must be throttled and must not trigger React re-renders per frame. Add a
camera-switch button only when enumerateDevices shows >1 video input.
```
**Done when:** on Chrome desktop + Android + iOS Safari the stream starts, state flips WAITING ⇄ DETECTED reliably, and closing the tab turns the camera light off.

---

### Phase 4: Scanner, countdown, multi-frame capture

Timeline
```
SCAN_FACE_DETECTED  --stable 800ms-->  SCAN_COUNTDOWN (3,2,1 ≈ 3 s, abort if face lost > 400 ms)
SCAN_CAPTURING      0 ──────────────── 2600 ms
                    sample every ~350 ms → accept up to 8, require ≥ 5
```

`services/captureService.ts`
```ts
export interface CapturedFrame { id: string; dataUrl: string; blob: Blob; t: number; hash: string; box: Box; }

export async function captureFace(video: HTMLVideoElement, box: Box): Promise<CapturedFrame> {
  const pad = 0.35;                          // include forehead/ears/chin
  const side = Math.max(box.width, box.height) * (1 + pad * 2);
  const cx = box.originX + box.width / 2, cy = box.originY + box.height / 2 - box.height * 0.05;
  const sx = Math.max(0, cx - side / 2), sy = Math.max(0, cy - side / 2);
  const s = Math.min(side, video.videoWidth - sx, video.videoHeight - sy);

  const canvas = new OffscreenCanvas(224, 224);      // CLIP input size; normalize here
  const ctx = canvas.getContext('2d')!;
  ctx.drawImage(video, sx, sy, s, s, 0, 0, 224, 224); // un-mirrored raw pixels
  const blob = await canvas.convertToBlob({ type: 'image/jpeg', quality: 0.92 });
  return { id: crypto.randomUUID(), blob, dataUrl: URL.createObjectURL(blob), t: performance.now(),
           hash: await dHash(canvas), box };
}
```

Frame rejection rules
- Fails `isGoodFace` → reject.
- **Near-duplicate:** 64-bit dHash Hamming distance < 4 vs. any accepted frame → reject.
- **Blur:** variance of Laplacian on a 64×64 grayscale copy below threshold → reject.
- Need ≥ 5 accepted frames by the end, otherwise `CAPTURE_ABORTED` with "Let's try once more!".
- **Hard timeout:** 8 s from entering capture; manual **Retry** always visible.

UI
- `ScannerFrame`: rounded-[2.5rem] mask, animated gradient border (CSS conic-gradient rotation, paused when reduced-motion), SVG corner brackets, small stars/hearts around, status pill below.
- `CountdownRing`: SVG circle with `strokeDashoffset` animated by Framer; numerals keyed with `AnimatePresence` (scale-fade).
- `ShutterFlash`: absolutely positioned white overlay, 120 ms opacity pulse each accepted frame.
- `FrameGallery`: "Frame 01 · 02 …" thumbnails with spring entrance (`layout` + `initial={{scale:0, rotate:-8}}`).

**Prompt 4**
```
Implement useScanner (orchestrates states WAITING → FACE_DETECTED → COUNTDOWN → CAPTURING),
captureService, and the scanner UI components. Capture 5–8 distinct, sharp, well-framed,
cropped 224×224 face frames over ~2.5 s using OffscreenCanvas without blocking the UI
(yield between frames; consider a Web Worker for blur/hash). Reject invalid/duplicate frames.
Abort gracefully if the face disappears; add max timeout and Retry. Revoke object URLs on reset.
```
**Done when:** repeatable capture of ≥ 5 unique frames, no dropped UI frames (>50 fps animation on a mid phone), face-lost abort works.

---

### Phase 5: Embedding engine and similarity (critical)

#### 5.1 Adapter interface (keeps the model swappable)
```ts
// services/embeddingService.ts
export interface EmbeddingAdapter {
  id: string;
  load(onProgress?: (p: { status: string; progress?: number }) => void): Promise<void>;
  embed(image: Blob | string): Promise<Float32Array>;   // L2-normalized
}
```

#### 5.2 CLIP adapter (image-to-image; no text prompts)
```ts
import { AutoProcessor, CLIPVisionModelWithProjection, RawImage, env } from '@huggingface/transformers';

env.allowLocalModels = false;           // use HF hub; or host at /models and set env.localModelPath

export class ClipAdapter implements EmbeddingAdapter {
  id = 'Xenova/clip-vit-base-patch32';
  private model!: any; private processor!: any;

  async load(cb?: (p: any) => void) {
    if (this.model) return;
    this.processor = await AutoProcessor.from_pretrained(this.id);
    this.model = await CLIPVisionModelWithProjection.from_pretrained(this.id, {
      dtype: 'q8',                      // small + fast
      device: (navigator as any).gpu ? 'webgpu' : 'wasm',
      progress_callback: cb,
    });
  }

  async embed(img: Blob | string) {
    const url = typeof img === 'string' ? img : URL.createObjectURL(img);
    const image = await RawImage.fromURL(url);
    const inputs = await this.processor(image);
    const { image_embeds } = await this.model(inputs);
    const v = Float32Array.from(image_embeds.data as Float32Array);
    return l2normalize(v);
  }
}
```
Load the model **once** (module singleton; start warming during `CAMERA_STARTING` so it's ready by the time capture ends). Run inference in a **Web Worker** (`worker.ts`) if the main thread stutters.

#### 5.3 Reference embeddings + cache
- Each character: 6–10 reference images (varied expressions/poses, front-facing cartoon faces preferred, plain backgrounds, consistent crop).
- On first load compute embeddings and store in **IndexedDB** keyed by `modelId + imageUrl + imageHash + version`. Invalidate when any of these change.
- Show a one-time "Preparing the character universe…" with **real** progress (`progress_callback` bytes + `done/total` reference images).
- Optional: precompute at build time into `embeddings.<modelId>.json` and ship it (fastest start-up).

#### 5.4 Cosine similarity
```ts
export const dot = (a: Float32Array, b: Float32Array) => a.reduce((s, x, i) => s + x * b[i], 0);
export const norm = (a: Float32Array) => Math.sqrt(dot(a, a));
export const cosine = (a: Float32Array, b: Float32Array) => dot(a, b) / (norm(a) * norm(b));
```

#### 5.5 Aggregation strategy (document this in `README` and in code)
1. For each user frame *u* and character *c*, compute `s(u, r)` for every reference *r*.
2. Per frame and character: **mean of top-3** reference similarities (robust to one odd reference).
3. Per character: **trimmed mean across frames** (drop highest and lowest if ≥ 6 frames).
4. **Baseline correction:** CLIP has character-specific "gravity" (e.g. one character's art style is simply closer to *every* photo). Pre-compute each character's mean score against a small neutral set of ~30 licensed/synthetic or consenting-contributor faces and **subtract it**: `adjusted_c = raw_c − baseline_c`. Ship baselines in `data/baselines.json` with the model ID. If unavailable, skip correction and note it in the README.
5. Winner = `argmax(adjusted_c)`.
6. **Display score:** show the truthful number the model produced, labelled "visual similarity", e.g. mean cosine × 100 for the winner. For friendly bars, show relative position among the three (e.g. min-max or softmax over `adjusted`) and **label** it "relative among these 3". Never present as a probability or calibrated percentage.

```ts
export function rank(frameEmbs: Float32Array[], chars: CharacterRefs[], baselines?: Record<string, number>) {
  return chars.map(c => {
    const perFrame = frameEmbs.map(u => {
      const sims = c.refEmbeddings.map(r => cosine(u, r)).sort((a, b) => b - a);
      return mean(sims.slice(0, 3));
    });
    const raw = trimmedMean(perFrame);
    return { id: c.id, raw, adjusted: raw - (baselines?.[c.id] ?? 0), perFrame };
  }).sort((a, b) => b.adjusted - a.adjusted);
}
```

#### 5.6 Validation (do this *before* styling!)
- Build a hidden `/dev/validate` page: upload test photos → view per-character raw/adjusted scores per frame and the winner.
- Check: (a) results vary across different people (not always the same winner), (b) stable across frames of the same person (winner agrees in ≥ 70 % of frames), (c) sanity: feeding each character's own reference image returns itself as the winner.
- If rankings are degenerate, try in order: baseline correction → better/more reference images → different crop padding → another encoder via the adapter (e.g. DINOv2 or a face-aware embedding such as a MobileFaceNet-class model, noting cartoon-domain mismatch) → be transparent in the README about limitations.

**Prompt 5**
```
Implement embeddingService with an EmbeddingAdapter interface and a ClipAdapter using
@huggingface/transformers (AutoProcessor + CLIPVisionModelWithProjection, image_embeds,
L2-normalized; NO text prompts, NO random values). Load the model once, report real download
progress, cache reference embeddings in IndexedDB with a versioned key, and implement
similarityService (cosine, top-3-per-frame, trimmed mean across frames, optional per-character
baseline subtraction, argmax). Add a /dev/validate page and Vitest tests for cosine/rank
(deterministic fixtures). If the model fails to load, surface a FATAL_ERROR, never fall back to fake data.
```
**Done when:** self-reference test passes, validate page shows sensible, varying results, and cold-start/warm-start timings are logged.

---

### Phase 6: Landing, permission, processing

**Landing**
- Heading "Who's Your Cartoon Twin? 💗", subtitle, supporting text, CTA **FIND MY CARTOON TWIN**, micro-copy "Just for fun • Takes only a few seconds".
- Sequence via Framer `staggerChildren`: background fade → heading rise → stickers `type:'spring'` pop → sparkles → CTA scale-in; CTA hover glow + bounce.
- Preview card with the 3 characters; Shinchan speech bubble "Let's see who you look like!".
- Sticker layout (desktop): top-left waving, top-right dancing, mid-left/right peeking; mobile: only 2 small stickers in corners, hidden behind content z-index, never over heading/CTA.

**Permission**
- Heading "Let's meet your cute little face! 🎀", description, camera illustration, privacy card (local processing, no upload without consent, local-only option), **ENABLE MY CAMERA**.

**Processing**
- "Finding your cartoon twin…" with rotating subtitles (every 1.8 s, `AnimatePresence`).
- Three floating character cards that glow in turn **as the real loop processes each character**, SVG connecting lines, pulsing circles, sparkles.
- Progress = real (`framesEmbedded / totalFrames`, then `characters compared / 3`); no fake percentages. Minimum display time ~1.5 s so the transition doesn't flash.

**Prompt 6**
```
Build Landing, CameraPermission and Processing screens exactly per the spec copy. Use Framer
Motion variants with staggered entrances and spring pops, CSS keyframes for ambient loops,
and honour prefers-reduced-motion. Decorative stickers are absolutely positioned,
pointer-events:none, and must not overlap headings, CTA, camera or controls at 360/390/430px.
Processing progress must reflect real work (frames embedded, characters compared).
```

---

### Phase 7: Cinematic reveal and results

**Reveal timeline (~5–6 s, skippable)**
| t | Beat |
|---|---|
| 0.0 | Fade to soft pink radial background |
| 0.4 | "YOUR CARTOON TWIN IS…" fades in (suspense, soft heartbeat pulse) |
| 1.4 | Glowing circular frame draws in (SVG stroke) |
| 2.0 | Character art springs in (`scale 0.2→1`, overshoot) + sparkles |
| 2.4 | Confetti (`canvas-confetti`, pink/lavender palette) + hearts burst |
| 2.8 | Name "SHINCHAN!! 💗" with per-letter bounce |
| 3.4 | Count-up of the **actual** computed score + label "visual similarity" |
| 4.2 | Per-character witty message fades in |
| 5.0 | "See details" → RESULTS |

Per-character variation: theme color, message, confetti shapes (stars for Shinchan, bells for Doraemon, shuriken for Hattori), decoration stickers.

**Results**
- Large `ResultCard` (art, name, score, funny description, "BEST MATCH" pill) + two `MiniCard`s.
- `ScoreBar`s animate from 0 after reveal; scale labelled "relative among these 3 · not a probability".
- Disclaimer line (verbatim from spec).

**Prompt 7**
```
Implement RevealSequence with the timeline above (Framer Motion useAnimate/variants), real score
count-up, per-character messages/decorations, canvas-confetti, and a Skip button + reduced-motion
variant (simple fade). Then ResultCard/MiniCard/ScoreBar with smooth fills and the required
disclaimer. Character art must never be overlapped by any sticker.
```

---

### Phase 8: Actions, share, save, optional upload

**Actions**: `SCAN AGAIN 💗`, `SHARE MY RESULT`, `SAVE RESULT`.

- **Scan again:** dispatch `RESET`; revoke object URLs; clear frames/result; reuse the live stream if still active, else re-request.
- **Save:** render a dedicated hidden `ShareCard` (character art + name + score + disclaimer, **no user face**) → `toPng(node, { pixelRatio: 2 })` → download. Wait for fonts/images (`document.fonts.ready`) first.
- **Share:** `navigator.canShare?.({ files })` → `navigator.share({ title, text, files:[png] })`; fallback: copy text summary to clipboard + toast. Never include raw face frames.
- **Consent panel (optional, off by default):** a clearly worded checkbox "Upload my scan photos to help improve Pookie Match", separate button "Upload", visible deletion info.

`services/uploadService.ts`
```ts
export async function uploadSession(payload: {
  sessionId: string; timestamp: string; character: string; scores: Record<string, number>;
  frames: Blob[];
}) {
  const url = import.meta.env.VITE_GOOGLE_APPS_SCRIPT_URL;
  if (!url) return { ok: false, reason: 'not-configured' };
  const fd = new FormData();
  fd.append('sessionId', payload.sessionId);
  fd.append('timestamp', payload.timestamp);
  fd.append('character', payload.character);
  fd.append('scores', JSON.stringify(payload.scores));
  payload.frames.forEach((b, i) => fd.append(`frame${i + 1}`, b, `${payload.sessionId}-${i + 1}.jpg`));
  try {
    // Apps Script web apps don't send CORS headers for POST responses → use no-cors, treat as fire-and-forget
    await fetch(url, { method: 'POST', body: fd, mode: 'no-cors' });
    return { ok: true };
  } catch { return { ok: false, reason: 'network' }; }
}
```

Apps Script (`Code.gs`, deployed as Web App → Execute as *me*, Access *Anyone*)
```js
const FOLDER_ID = 'YOUR_DRIVE_FOLDER_ID';
const SHEET_ID  = 'YOUR_SHEET_ID';

function doPost(e) {
  const p = e.parameter, files = e.files || {};   // multipart: use blobs via e.parameters or base64 variant
  const folder = DriveApp.getFolderById(FOLDER_ID).createFolder(p.sessionId);
  const links = [];
  Object.keys(e.parameters).filter(k => k.startsWith('frame')).forEach(k => {
    // If using base64 JSON instead of multipart, decode with Utilities.base64Decode and newBlob(...)
  });
  SpreadsheetApp.openById(SHEET_ID).getSheets()[0]
    .appendRow([p.sessionId, p.timestamp, p.character, p.scores, folder.getUrl()]);
  return ContentService.createTextOutput(JSON.stringify({ ok: true }));
}
```
> **Practical note:** Apps Script's `doPost` handles multipart file blobs poorly. The most reliable approach is to send **JSON with base64-encoded images** (`Content-Type: text/plain` to avoid a CORS preflight), decode with `Utilities.base64Decode` + `Utilities.newBlob`, and save to Drive. Choose one approach and keep the client and script in sync.

Rules
- No secrets/service-account keys in the frontend; the script runs under the owner's account.
- Failure, missing URL, or declined consent → continue local-only with a friendly toast.
- Deletion: show the session ID and `VITE_DELETION_CONTACT` instructions ("email us your session ID and we'll delete it"); optionally add a `?delete=<sessionId>` Apps Script action behind a secret you control server-side.
- Add a short privacy notice listing exactly what is uploaded.

**Prompt 8**
```
Implement ActionBar (Scan Again, Share, Save), ShareCard export via html-to-image (no user face),
Web Share API with clipboard fallback, and an opt-in ConsentPanel + uploadService targeting
VITE_GOOGLE_APPS_SCRIPT_URL. Provide the Apps Script Code.gs (Drive folder + Sheet append) and
a deployment README. Uploads happen only after explicit consent; failures never block results.
```

---

### Phase 9: Responsive, accessibility, performance, QA

**Responsive**
- Widths: **360, 390, 430**, 768, 1024, 1440. No horizontal scroll (`overflow-x: clip`, test with `document.documentElement.scrollWidth`).
- Scanner: `aspect-[3/4]` on mobile, `aspect-[4/3]` desktop, max-height `calc(100dvh - 220px)`.
- Buttons ≥ 48 px touch height. Use `dvh`, `env(safe-area-inset-*)`.
- Decoration density: desktop 100 %, tablet ~60 %, mobile ~35 %; hide stickers that would collide.

**Accessibility**
- Live region (`aria-live="polite"`) for scanner status text and countdown.
- Visible `focus-visible` rings; full keyboard operability; labelled buttons.
- Contrast: body text `#633B53` on `#FFF0F6` passes AA; **muted `#A17A91` on light pink fails for small text**. Use it only for ≥ 18 px/large or darken it to ~`#8A5F78` for small copy.
- Decorative elements `aria-hidden`. Alt text for character art. Provide a "reduce motion" respect plus an in-app toggle.

**Performance**
- Lazy-load heavy chunks (`transformers`, `mediapipe`) with dynamic `import()`; preload while the user reads the permission screen.
- Detection throttled (~15 fps); avoid per-frame React state; `will-change` only on animating elements; pause ambient animations when the tab is hidden (`visibilitychange`).
- Compress stickers (WebP/animated WebP over GIF), size ≤ 150 KB each, lazy-load below-the-fold.
- Budget: LCP < 2.5 s on landing; first scan-ready ≤ 8 s on cold start (models cached after).

**Test matrix**
| Scenario | Expected |
|---|---|
| Permission denied | Friendly error + retry + browser-settings hint |
| No camera | "No camera found" state |
| Camera in use | Specific message |
| HTTP (non-secure) | Explains HTTPS requirement |
| Face leaves during countdown | Back to WAITING, no frames kept |
| Two faces | Prompts "one cutie at a time" |
| Low light / blur | Frames rejected, retry hint |
| Model download fails offline | FATAL_ERROR with Retry (no fake result) |
| Reduced motion | No ambient loops; reveal becomes fades |
| Scan again ×5 | No memory growth (URLs revoked), camera stays stable |
| iOS Safari | `playsInline muted` on `<video>`, works after user gesture |

Browsers: Chrome, Edge, Safari (iOS 16+), Firefox, Samsung Internet.

---

### Phase 10: Deployment

- Host on **HTTPS** (Vercel, Netlify, Cloudflare Pages). Camera requires a secure context.
- Self-host `blaze_face_short_range.tflite` and the MediaPipe WASM files (or pin CDN versions).
- Add cache headers for `/models/*` and `/assets/*` (`immutable`).
- If using SharedArrayBuffer-dependent WASM threading, set COOP/COEP headers; otherwise Transformers.js works single-threaded.
- Environment variables set in the host dashboard.
- Add `README.md` covering: how it works, the aggregation strategy, model-swap instructions, asset licensing, privacy, Apps Script setup, known limitations.

---

## 6. Master prompt (one-shot version)

Paste this to start an AI coding session, then continue with the phase prompts above.

```
You are a senior frontend engineer, creative UI/UX designer, motion designer and anime art director.
Build "Pookie Match" end to end: a kawaii anime-style website where a visitor enables their camera,
a MediaPipe FaceDetector (local, in-browser) gates a stable face, a 3-2-1 countdown starts a ~2.5 s
scan capturing 5–8 distinct cropped face frames, Transformers.js (CLIP vision encoder, image-to-image
embeddings) compares them with cached reference embeddings of Shinchan, Doraemon and Ninja Hattori
using cosine similarity (top-3 per frame, trimmed mean across frames, optional baseline correction),
then a cinematic reveal shows the winner with the real computed score.

Stack: React + Vite + TypeScript + Tailwind + Framer Motion + Lucide + html-to-image.
Follow the folder structure, the typed state machine (WELCOME → CAMERA_PERMISSION → CAMERA_STARTING
→ SCAN_* → PROCESSING → REVEAL → RESULTS, with CAMERA_ERROR/FATAL_ERROR), and the palette/typography
in the spec. Constraints: entertainment only; never fake scores; no uploads without explicit consent;
all decorations pointer-events:none and never overlap camera, headings, buttons or result art;
respect prefers-reduced-motion; no horizontal scroll at 360/390/430px; show the disclaimer
"This is an AI-powered entertainment result, not a scientific facial resemblance measurement."
Work phase by phase, run the app after each phase, and write tests for the state machine and
similarity logic. Ask before substituting any technology.
```

---

## 7. Acceptance checklist

- [ ] Camera requested only after button click; all 5 error types handled with retry
- [ ] Face detection local; scan starts only after ≥ 800 ms stable valid face
- [ ] 5–8 unique, sharp, cropped frames; abort + retry on face loss/timeout
- [ ] Real CLIP embeddings; model loaded once; reference embeddings cached in IndexedDB
- [ ] Documented aggregation; self-reference sanity test passes; results vary across people
- [ ] No fake percentages, no random fallbacks, scores labelled "visual similarity"
- [ ] Cinematic reveal with real score, per-character variations, skip + reduced-motion variants
- [ ] Share / Save work (no raw face in exports); clipboard fallback
- [ ] Optional upload only after consent; fails gracefully; deletion instructions shown
- [ ] No overlap of decorations with interactive/critical content at 360, 390, 430, tablet, desktop
- [ ] Keyboard + screen-reader friendly; AA contrast for small text
- [ ] Camera tracks stopped on exit; object URLs revoked; no memory growth over repeated scans
- [ ] Deployed over HTTPS; README documents limitations and asset licensing

---

## 8. Known limitations (be upfront in the README)

1. CLIP image-to-image similarity between photographs and cartoons reflects general visual features (colors, shapes, lighting), not true facial resemblance. Rankings can be biased; baseline correction and good reference sets reduce but don't eliminate this.
2. Scores are relative, uncalibrated similarity values, not probabilities.
3. Lighting, camera quality, glasses, hair, and backgrounds noticeably affect results.
4. Initial model download (~tens of MB quantized) needs a decent connection; it is cached afterwards.
5. Character IP: use only assets you're permitted to use, and keep the project non-commercial and unaffiliated.
