# Roadmap / Execution Status

## Completed (Phases 1–10: Production Ready, Tests Passing, Build Clean)
- **Design system & UX**: Kawaii pastel palette, typography, responsive mobile-first shell, ambient paused animations when tab hidden.
- **State machine**: 12 deterministic states, typed actions, error recovery, and camera transitions.
- **Face Detection & Quality**: MediaPipe BlazeFace runner, real-time bounding box tracking, size/centering checks, Laplacian variance blur gating (`BLUR_MIN`), dHash duplicate avoidance.
- **Capture loop**: 3-2-1 countdown ring, multi-frame capture (5–8 sharp face crops), shutter flash animation, frame gallery preview.
- **AI Matching Engine**: Transformers.js CLIP vision tower (`Xenova/clip-vit-base-patch32`), L2-normalized cosine similarity, trimmed-mean aggregation across frames, baseline offset balancing.
- **Assets & Art**:
  - 18 reference images (6 per character) generated and stored under `/public/assets/characters/{shinchan,doraemon,hattori}/ref-01..06.jpg`.
  - Shipped precomputed reference embeddings in `src/data/referenceEmbeddings.json` and `/public/assets/reference-embeddings.json` with 100% leave-one-out validation accuracy.
  - Transparent vector anime art for Shinchan, Doraemon, and Ninja Hattori, plus pose stickers (waving, dancing, running, laughing/celebrating, sitting, ribbons, stars).
- **Engine Validation**:
  - Leave-one-out self-test accuracy: 100% (18/18).
  - Character baselines calibrated in `src/data/baselines.ts`.
  - Validation dashboard available at `/?dev=validate`.
- **Stream Lifecycle & Scan Again**:
  - Persistent camera stream management in `cameraService.ts`.
  - "Scan again" directly resumes active video feed without returning to permission prompts.
- **Accessibility & Motion**:
  - In-app "Animations: ON / OFF" toggle with localStorage persistence.
  - Respects OS `prefers-reduced-motion` and user preference overrides.
  - Screen-reader live regions, accessible contrast ratios, and keyboard navigation.
- **Bilingual Japanese Accents**:
  - Japanese character names (クレヨンしんちゃん, ドラえもん, 忍者ハットリくん) and iconic catchphrases integrated in Reveal and Results screens.
  - Per-character reveal badges, confetti shapes, and theme colors.
- **Privacy Policy**:
  - Dedicated interactive privacy modal and footer disclosures.
  - Guarantees 100% on-device local AI processing, zero tracking, and strictly opt-in guestbook sharing.
- **Phase 10 Deployment Ready**:
  - Self-hosted MediaPipe WASM and `blaze_face_short_range.tflite` in `/public/models/` with automatic CDN fallback.
  - Immutable caching (`Cache-Control: public, max-age=31536000, immutable`) for `/assets/*` and `/models/*`.
  - Security headers & strict CSP configured for Vercel (`vercel.json`), Netlify (`netlify.toml`), and Cloudflare Pages (`public/_headers`).

## Maintenance & Optional Backlog
- WebGPU acceleration toggle in `ClipAdapter` for supported browsers.
- Web Worker embedding offloading if processing on low-end mobile devices shows frame drops.
- Community guestbook backend deployment via Google Apps Script (`apps-script/Code.gs`).
