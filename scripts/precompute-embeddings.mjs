import fs from "fs";
import path from "path";
import { RawImage, AutoProcessor, CLIPVisionModelWithProjection } from "@huggingface/transformers";

const BASE_DIR = path.join(process.cwd(), "public", "assets", "characters");
const CHAR_IDS = ["shinchan", "doraemon", "hattori"];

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
  console.log("Scanning character directories for image files (.jpg, .jpeg, .png, .webp)...");
  
  const characterFiles = {};
  const refUrls = {};

  for (const id of CHAR_IDS) {
    const dir = path.join(BASE_DIR, id);
    if (!fs.existsSync(dir)) {
      console.warn(`Directory not found: ${dir}`);
      characterFiles[id] = [];
      refUrls[id] = [];
      continue;
    }

    const files = fs
      .readdirSync(dir)
      .filter((f) => /^ref-\d+\.(jpg|jpeg|png|webp)$/i.test(f))
      .sort((a, b) => {
        const numA = parseInt(a.match(/\d+/)?.[0] || "0", 10);
        const numB = parseInt(b.match(/\d+/)?.[0] || "0", 10);
        return numA - numB;
      });

    characterFiles[id] = files;
    refUrls[id] = files.map((f) => `/assets/characters/${id}/${f}`);
    console.log(`Found ${files.length} reference images for ${id}:`, files);
  }

  // Save the manifest of found character reference files
  fs.writeFileSync(
    path.join(process.cwd(), "src", "data", "characterFiles.json"),
    JSON.stringify(refUrls, null, 2)
  );
  console.log("Wrote character reference URLs to src/data/characterFiles.json");

  console.log("\nLoading CLIP model (Xenova/clip-vit-base-patch32)...");
  const processor = await AutoProcessor.from_pretrained("Xenova/clip-vit-base-patch32");
  const model = await CLIPVisionModelWithProjection.from_pretrained("Xenova/clip-vit-base-patch32", {
    dtype: "q8",
    device: "cpu",
  });

  console.log("Computing pre-embeddings with proper center-crop and 224x224 RGB conversion...");
  const embeddingsMap = {};

  for (const id of CHAR_IDS) {
    embeddingsMap[id] = [];
    const dir = path.join(BASE_DIR, id);
    const files = characterFiles[id];

    for (let i = 0; i < files.length; i++) {
      const f = files[i];
      const imgPath = path.join(dir, f);
      let raw = await RawImage.read(imgPath);

      // Convert RGBA or grayscale to standard 3-channel RGB
      if (raw.channels !== 3) {
        raw = raw.rgb();
      }

      // Proper square center crop and 224x224 resize for CLIP vision tower
      const minSide = Math.min(raw.width, raw.height);
      const cropped = await raw.center_crop(minSide, minSide);
      const resized = await cropped.resize(224, 224);

      const inputs = await processor(resized);
      const { image_embeds } = await model(inputs);
      const normalized = Array.from(l2norm(Float32Array.from(image_embeds.data)));
      embeddingsMap[id].push(normalized);
      console.log(`  Processed [${id}] ${f} (${raw.width}x${raw.height} -> 224x224)`);
    }
  }

  // Save embeddings JSON
  const jsonStr = JSON.stringify(embeddingsMap);
  fs.writeFileSync(path.join(process.cwd(), "src", "data", "referenceEmbeddings.json"), jsonStr);
  fs.writeFileSync(path.join(process.cwd(), "public", "assets", "reference-embeddings.json"), jsonStr);
  console.log("\nWrote precomputed reference embeddings to src/data and public/assets!");

  // Compute mean similarity baselines
  const meanSim = {};
  for (const c1 of CHAR_IDS) {
    let sum = 0, count = 0;
    for (const c2 of CHAR_IDS) {
      for (const v1 of embeddingsMap[c1]) {
        for (const v2 of embeddingsMap[c2]) {
          sum += dot(new Float32Array(v1), new Float32Array(v2));
          count++;
        }
      }
    }
    meanSim[c1] = +(sum / (count || 1)).toFixed(4);
  }
  console.log("Computed mean baselines:", meanSim);

  const baselinesContent = `// Per-character mean raw cosine against reference set.
export const BASELINES: Record<string, number> = ${JSON.stringify(meanSim, null, 2)};
`;
  fs.writeFileSync(path.join(process.cwd(), "src", "data", "baselines.ts"), baselinesContent);
  console.log("Updated src/data/baselines.ts!");
}

main().catch(console.error);
