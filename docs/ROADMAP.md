# Roadmap / remaining plan

## Done (Phases 1–9, code complete, 20 tests passing, production build OK)
Design system · state machine · camera + MediaPipe detection · countdown + multi-frame capture · CLIP embeddings + similarity + validate page · landing/permission/processing · reveal + results · share/save/optional upload · footer, lazy-loaded heavy libs, ambient-animation pause when tab hidden.

## Must do before launch (blocking)
1. **Assets:** reference images (6–10/character) and real transparent stickers/GIFs (poses: waving, dancing, running, celebrating, sitting). Rights-cleared only.
2. **Validate the engine** (`/?dev=validate`): self-reference accuracy, winner distribution over ~30 varied faces, baselines into `data/baselines.ts`. If lopsided: better refs → different crop padding → another model via the adapter.
3. **Real-device QA** (not yet done, no browser available when built): Chrome/Edge/Firefox desktop, Android Chrome, iOS Safari 16+, Samsung Internet. Check 360/390/430px widths, no horizontal scroll, stickers never overlap camera/headings/buttons.
4. **Tune thresholds on real cameras:** `BLUR_MIN` (captureService), face size/centre limits (faceQuality), stability/countdown timings (useFaceDetection/useScanner).

## Phase 10: Deploy
- HTTPS host (Vercel/Netlify/Cloudflare Pages); camera needs a secure context.
- Self-host `blaze_face_short_range.tflite` and MediaPipe WASM in `/public/models` (currently CDN-pinned); update URLs in `faceDetectionService.ts`. Consider self-hosting the CLIP model too (`env.localModelPath`).
- Cache headers: immutable for `/assets/*` and `/models/*`.
- CSP allowing script/connect to your hosts + `huggingface.co`, `cdn.jsdelivr.net`, `storage.googleapis.com` (until self-hosted).
- Deploy Apps Script (optional), set env vars in the host dashboard, test upload + deletion end to end.

## Polish backlog (nice to have)
- Accessibility pass: screen-reader walkthrough, keyboard-only run, in-app "reduce motion" toggle, verify contrast on all tinted backgrounds.
- Performance: move embedding to a Web Worker if the UI stutters; try WebGPU device in `ClipAdapter`; ship precomputed reference embeddings JSON to skip first-run work; compress stickers to WebP (<150 KB).
- Reuse the live camera stream on "Scan again" (currently returns to the permission screen).
- Per-character reveal decorations (character-specific stickers/bubbles), bows/ribbons, Japanese copy accents.
- Optional: model-progress retry UI, offline/slow-network messaging, analytics-free error logging, e2e tests (Playwright with fake camera `--use-fake-device-for-media-stream`).
- README: add screenshots, asset-licensing notes, privacy policy page.

## Known risks
Ranking quality (CLIP vs cartoons) · character IP/licensing · model download size on slow networks (~tens of MB) · Apps Script upload response is opaque (no-cors), so "uploaded" means "sent".
