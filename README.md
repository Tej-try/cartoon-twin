# 🎀 Pookie Match
In-browser "which cartoon do you look like?" experience (Shinchan / Doraemon / Ninja Hattori). Entertainment only: no biometric identification. 100% runs locally in the browser via WebAssembly unless the user opts in to share to the optional community guestbook.

## Features & Highlights
- **100% On-Device AI Inference**: MediaPipe BlazeFace detection and CLIP vision embeddings (`Xenova/clip-vit-base-patch32`) run client-side in WebAssembly/WebGPU. No camera video or facial photos leave the user's device.
- **Self-Hosted AI Models**: Both `blaze_face_short_range.tflite` and MediaPipe WASM binaries are self-hosted in `/public/models` with automatic CDN fallback.
- **Instant First-Run**: Ships precomputed reference embeddings (`/assets/reference-embeddings.json`) with IndexedDB caching so the app matches immediately without waiting for reference embedding computation.
- **Camera Stream Persistence**: Live stream persists across scans; clicking "SCAN AGAIN 💗" reuses the camera immediately without bouncing back to permission prompts.
- **Accessibility & Motion Controls**: Built-in in-app "Animations: ON/OFF" toggle, respects `prefers-reduced-motion`, screen-reader polite regions, and keyboard-navigable interactive controls.
- **Vector Artwork & Poses**: Rights-cleared, crisp vector anime illustrations for Shinchan, Doraemon, and Ninja Hattori, plus animated stickers for waving, dancing, running, and celebrations.
- **Bilingual Japanese Accents**: Japanese character names (クレヨンしんちゃん, ドラえもん, 忍者ハットリくん) and iconic catchphrases.
- **Export & Share**: Generates clean share cards via `html-to-image` without user faces for private, safe social sharing.
- **Deployment Ready**: Pre-configured headers for Vercel (`vercel.json`), Netlify (`netlify.toml`), and Cloudflare Pages (`public/_headers`) with immutable caching and strict Content Security Policy (CSP).

---

## Quickstart

```bash
# 1. Install dependencies
npm install

# 2. Start local development server
npm run dev              # http://localhost:5173 (camera works on localhost or HTTPS)

# 3. Run unit tests
npm test                 # 21 unit tests passing

# 4. Production build
npm run build
```

Dev diagnostic pages:
- `/?dev=validate`: Self-reference validation test, leave-one-out accuracy, and baseline calibration.
- `/?dev=gallery`: Interactive design system component palette.

---

## Architecture & Codebase Structure

```
src/
  components/
    camera/       CameraScreen, PermissionCard
    common/       ui (Button, Card, Pill), PrivacyModal
    decorations/  art (vector SVG stickers/poses), Decor (Blobs, Petals, Sparkles)
    dev/          Validate (engine diagnostic), Gallery
    landing/      Landing hero view
    layout/       AppShell, Footer (motion toggle, privacy link)
    processing/   ProcessingRunner (realtime progress & animated pipeline)
    results/      ResultsScreen, RevealSequence, ActionBar, ConsentPanel
    scanner/      ScannerParts (Corners, CountdownRing, FrameGallery)
  data/           characters.ts, baselines.ts, referenceEmbeddings.json
  hooks/          useFaceDetection, useScanner, useReducedMotion
  services/       cameraService, captureService, embeddingService, faceDetectionService,
                  similarityService, shareService, uploadService
  state/          machine.ts (state machine & transition reducer), AppContext.tsx
  styles/         theme.css (kawaii design tokens & keyframes)
  utils/          cosineSimilarity, faceQuality, imageProcessing, scoring, sessionUtils
public/
  assets/         characters/{shinchan,doraemon,hattori}/ (ref-01..ref-06.jpg)
  models/         blaze_face_short_range.tflite, wasm/ (self-hosted MediaPipe runtime)
  _headers        Cloudflare Pages / static hosting cache and CSP headers
```

---

## How Matching Works

1. **Detection & Quality Gating**: MediaPipe BlazeFace tracks face position, stability, and bounding box dimensions in real-time.
2. **Multi-Frame Capture**: Automatically captures 5–8 sharp, distinct 224×224 crops using Laplacian variance blur detection and dHash duplicate rejection.
3. **Vision Embeddings**: Transforms each face crop into an L2-normalized 512-dimensional vector via CLIP vision tower.
4. **Balanced Similarity**: Computes cosine similarities against character reference clusters, trimmed-mean aggregation across frames, and baseline correction for balanced winner distribution.

---

## Privacy Policy & Data Handling

1. **Camera Feed**: Kept in volatile browser memory (`MediaStream`). No frame data or video packets are transmitted to external servers.
2. **AI Processing**: Model weights run locally in client WebAssembly.
3. **No Trackers**: Zero third-party analytics, zero fingerprinting, zero ad networks.
4. **Optional Guestbook**: Optional photo upload is strictly opt-in with explicit consent via Google Apps Script endpoint.
"# cartoon-twin" 
