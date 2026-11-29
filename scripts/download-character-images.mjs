import fs from "fs";
import path from "path";
import { RawImage, AutoProcessor, CLIPVisionModelWithProjection } from "@huggingface/transformers";

const VERIFIED_WEB_SOURCES = {
  shinchan: [
    "https://raw.githubusercontent.com/maanyadanayak/Shinchan-s-world/main/m1.jpeg",
    "https://raw.githubusercontent.com/maanyadanayak/Shinchan-s-world/main/m2.jpeg",
    "https://raw.githubusercontent.com/maanyadanayak/Shinchan-s-world/main/m3.jpeg",
    "https://raw.githubusercontent.com/maanyadanayak/Shinchan-s-world/main/m4.jpeg",
    "https://raw.githubusercontent.com/maanyadanayak/Shinchan-s-world/main/m5.jpeg",
    "https://raw.githubusercontent.com/maanyadanayak/Shinchan-s-world/main/m6.jpeg"
  ],
  doraemon: [
    "https://raw.githubusercontent.com/AlleyBo55/doraemon/master/assets/dora-sprites/icon.png",
    "https://raw.githubusercontent.com/Rosh0011/doraemon-bamboo-copter-game/main/assets/doraemon.png",
    "https://raw.githubusercontent.com/shenzekun/doraemon/master/img/Doraemon.png",
    "https://upload.wikimedia.org/wikipedia/commons/thumb/7/72/Doraemon%2C_serial_publication.png/250px-Doraemon%2C_serial_publication.png",
    "https://upload.wikimedia.org/wikipedia/commons/thumb/f/fa/Doraemon_1979Logo.jpg/250px-Doraemon_1979Logo.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5a/Doraemon_Anime_Outline.png/250px-Doraemon_Anime_Outline.png"
  ],
  hattori: [
    "https://raw.githubusercontent.com/Shenbagarani/NinjaHattori/master/hattori.png",
    "https://raw.githubusercontent.com/Shenbagarani/NinjaHattori/master/ninja.jpg",
    "https://raw.githubusercontent.com/TirthPatel06/NinjaHattori/master/hattory.png",
    "https://raw.githubusercontent.com/Aman7Sharma77/ninjapage/main/ninja.jpeg",
    "https://raw.githubusercontent.com/Aman7Sharma77/ninjapage/main/download.jpeg",
    "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d1/Ninja_Hattori-kun_C76.jpg/250px-Ninja_Hattori-kun_C76.jpg"
  ]
};

function l2norm(arr) {
  let sum = 0;
  for (let i = 0; i < arr.length; i++) sum += arr[i] * arr[i];
  const mag = Math.sqrt(sum) || 1;
  const out = new Float32Array(arr.length);
  for (let i = 0; i < arr.length; i++) out[i] = arr[i] / mag;
  return out;
}

function dot(a, b) {
  let s = 0;
  for (let i = 0; i < a.length; i++) s += a[i] * b[i];
  return s;
}

async function main() {
  console.log("Downloading character images from verified web sources...");
  const headers = { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)" };

  for (const [charId, urls] of Object.entries(VERIFIED_WEB_SOURCES)) {
    const dir = path.join(process.cwd(), "public", "assets", "characters", charId);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

    for (let i = 0; i < urls.length; i++) {
      const url = urls[i];
      const fn = `ref-${String(i + 1).padStart(2, "0")}.jpg`;
      const outPath = path.join(dir, fn);

      console.log(`[${charId}] Downloading ${fn} from ${url}...`);
      const res = await fetch(url, { headers });
      if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.statusText}`);

      const arrayBuf = await res.arrayBuffer();
      const blob = new Blob([arrayBuf], { type: res.headers.get("content-type") || "image/jpeg" });
      const raw = await RawImage.fromBlob(blob);

      // Convert to RGB
      const rgb = raw.channels === 3 ? raw : raw.rgb();

      // Square crop and resize to 224x224
      const minSide = Math.min(rgb.width, rgb.height);
      const cropped = await rgb.center_crop(minSide, minSide);
      const resized = await cropped.resize(224, 224);

      await resized.save(outPath);
      console.log(`✓ Saved ${charId}/${fn} (224x224 JPEG, ${fs.statSync(outPath).size} bytes)`);
    }
  }

  console.log("\nAll 18 images downloaded and saved!");
  console.log("Loading CLIP model and precomputing reference embeddings...");

  const processor = await AutoProcessor.from_pretrained("Xenova/clip-vit-base-patch32");
  const model = await CLIPVisionModelWithProjection.from_pretrained("Xenova/clip-vit-base-patch32", { dtype: "q8", device: "cpu" });

  const embeddingsMap = {};
  for (const charId of Object.keys(VERIFIED_WEB_SOURCES)) {
    const dir = path.join(process.cwd(), "public", "assets", "characters", charId);
    embeddingsMap[charId] = [];

    for (let i = 0; i < 6; i++) {
      const fn = `ref-${String(i + 1).padStart(2, "0")}.jpg`;
      const imgPath = path.join(dir, fn);
      const raw = await RawImage.read(imgPath);
      const inputs = await processor(raw);
      const { image_embeds } = await model(inputs);
      const normalized = Array.from(l2norm(Float32Array.from(image_embeds.data)));
      embeddingsMap[charId].push(normalized);
    }
  }

  // Write embeddings JSON
  const jsonStr = JSON.stringify(embeddingsMap);
  fs.writeFileSync(path.join(process.cwd(), "src", "data", "referenceEmbeddings.json"), jsonStr);
  fs.writeFileSync(path.join(process.cwd(), "public", "assets", "reference-embeddings.json"), jsonStr);
  console.log("Wrote updated embeddings JSON to src/data and public/assets!");

  // Self-test
  let total = 0, correct = 0;
  const perChar = {};
  for (const charId of Object.keys(embeddingsMap)) {
    perChar[charId] = { correct: 0, total: 0 };
    const ownEmbeds = embeddingsMap[charId];
    for (let i = 0; i < ownEmbeds.length; i++) {
      const testVec = new Float32Array(ownEmbeds[i]);
      let bestChar = "", bestSim = -Infinity;
      for (const [candId, candEmbeds] of Object.entries(embeddingsMap)) {
        let maxSim = -Infinity;
        for (let j = 0; j < candEmbeds.length; j++) {
          if (candId === charId && i === j) continue;
          const sim = dot(testVec, new Float32Array(candEmbeds[j]));
          if (sim > maxSim) maxSim = sim;
        }
        if (maxSim > bestSim) {
          bestSim = maxSim;
          bestChar = candId;
        }
      }
      total++;
      perChar[charId].total++;
      if (bestChar === charId) {
        correct++;
        perChar[charId].correct++;
      }
    }
  }

  const accuracy = correct / total;
  console.log(`Self-reference accuracy: ${(accuracy * 100).toFixed(1)}% (${correct}/${total})`);
  console.log("Per character accuracy:", perChar);

  // Baselines
  const meanSim = {};
  for (const c1 of Object.keys(embeddingsMap)) {
    let sum = 0, count = 0;
    for (const c2 of Object.keys(embeddingsMap)) {
      for (const v1 of embeddingsMap[c1]) {
        for (const v2 of embeddingsMap[c2]) {
          sum += dot(new Float32Array(v1), new Float32Array(v2));
          count++;
        }
      }
    }
    meanSim[c1] = +(sum / count).toFixed(4);
  }
  console.log("Character mean similarities:", meanSim);

  const baselinesContent = `// Per-character mean raw cosine against reference set (auto-computed from web reference images).
export const BASELINES: Record<string, number> = ${JSON.stringify(meanSim, null, 2)};
`;
  fs.writeFileSync(path.join(process.cwd(), "src", "data", "baselines.ts"), baselinesContent);
  console.log("Updated src/data/baselines.ts!");
}

main().catch(console.error);
