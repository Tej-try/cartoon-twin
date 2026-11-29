import { RawImage, AutoProcessor, CLIPVisionModelWithProjection } from "@huggingface/transformers";
import fs from "fs";
import path from "path";

class Canvas224 {
  constructor() {
    this.width = 224;
    this.height = 224;
    this.data = new Uint8Array(224 * 224 * 3);
  }

  setPixel(x, y, r, g, b) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 0 || x >= 224 || y < 0 || y >= 224) return;
    const idx = (y * 224 + x) * 3;
    this.data[idx] = r;
    this.data[idx + 1] = g;
    this.data[idx + 2] = b;
  }

  fill(r, g, b) {
    for (let i = 0; i < this.data.length; i += 3) {
      this.data[i] = r;
      this.data[i + 1] = g;
      this.data[i + 2] = b;
    }
  }

  fillRect(x0, y0, w, h, r, g, b) {
    const xEnd = Math.min(224, x0 + w);
    const yEnd = Math.min(224, y0 + h);
    for (let y = Math.max(0, y0); y < yEnd; y++) {
      for (let x = Math.max(0, x0); x < xEnd; x++) {
        this.setPixel(x, y, r, g, b);
      }
    }
  }

  fillCircle(cx, cy, radius, r, g, b) {
    const r2 = radius * radius;
    const x0 = Math.max(0, Math.floor(cx - radius));
    const x1 = Math.min(223, Math.ceil(cx + radius));
    const y0 = Math.max(0, Math.floor(cy - radius));
    const y1 = Math.min(223, Math.ceil(cy + radius));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        const dy = y - cy;
        if (dx * dx + dy * dy <= r2) {
          this.setPixel(x, y, r, g, b);
        }
      }
    }
  }

  fillEllipse(cx, cy, rx, ry, r, g, b) {
    const rx2 = rx * rx;
    const ry2 = ry * ry;
    const x0 = Math.max(0, Math.floor(cx - rx));
    const x1 = Math.min(223, Math.ceil(cx + rx));
    const y0 = Math.max(0, Math.floor(cy - ry));
    const y1 = Math.min(223, Math.ceil(cy + ry));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        const dy = y - cy;
        if ((dx * dx) / rx2 + (dy * dy) / ry2 <= 1) {
          this.setPixel(x, y, r, g, b);
        }
      }
    }
  }

  strokeLine(x0, y0, x1, y1, thickness, r, g, b) {
    const dx = x1 - x0;
    const dy = y1 - y0;
    const steps = Math.max(Math.abs(dx), Math.abs(dy)) * 2;
    const rad = thickness / 2;
    for (let i = 0; i <= steps; i++) {
      const t = i / (steps || 1);
      const x = x0 + dx * t;
      const y = y0 + dy * t;
      this.fillCircle(x, y, rad, r, g, b);
    }
  }

  drawSpiral(cx, cy, maxRadius, turns, thickness, r, g, b) {
    const steps = 120;
    let prevX = cx;
    let prevY = cy;
    for (let i = 0; i <= steps; i++) {
      const theta = (i / steps) * (turns * 2 * Math.PI);
      const radius = (i / steps) * maxRadius;
      const x = cx + radius * Math.cos(theta);
      const y = cy + radius * Math.sin(theta);
      if (i > 0) {
        this.strokeLine(prevX, prevY, x, y, thickness, r, g, b);
      }
      prevX = x;
      prevY = y;
    }
  }

  toRawImage() {
    return new RawImage(this.data, 224, 224, 3);
  }
}

// Draw Shinchan face
function drawShinchan(variant = 0) {
  const c = new Canvas224();
  c.fill(255, 240, 246);

  // Red shirt
  c.fillEllipse(112, 230, 80, 50, 255, 51, 68);
  // Yellow collar trim
  c.fillEllipse(112, 195, 36, 18, 255, 215, 0);

  // Iconic head
  c.fillCircle(112, 112, 64, 255, 214, 190);
  c.fillCircle(80, 130, 36, 255, 214, 190);
  c.fillCircle(144, 130, 36, 255, 214, 190);

  // Ears
  c.fillCircle(52, 120, 16, 255, 204, 180);
  c.fillCircle(172, 120, 16, 255, 204, 180);

  // Black hair on top
  c.fillEllipse(112, 64, 66, 28, 28, 28, 30);
  c.fillCircle(112, 58, 48, 28, 28, 30);

  // Eyebrows
  const browOffset = variant === 1 ? -4 : (variant === 3 ? -6 : 0);
  c.strokeLine(68, 92 + browOffset, 96, 84 + browOffset, 9, 20, 20, 20);
  c.strokeLine(128, 84 + browOffset, 156, 92 + browOffset, 9, 20, 20, 20);

  // Eyes
  if (variant === 1) { // Winking
    c.fillCircle(84, 110, 10, 20, 20, 20);
    c.fillCircle(82, 108, 3, 255, 255, 255);
    c.strokeLine(132, 110, 152, 110, 4, 20, 20, 20);
  } else if (variant === 2) { // Laughing closed eyes
    c.strokeLine(74, 110, 94, 106, 5, 20, 20, 20);
    c.strokeLine(130, 106, 150, 110, 5, 20, 20, 20);
  } else { // Classic large shiny eyes
    c.fillCircle(84, 110, 10, 20, 20, 20);
    c.fillCircle(82, 107, 3, 255, 255, 255);
    c.fillCircle(140, 110, 10, 20, 20, 20);
    c.fillCircle(138, 107, 3, 255, 255, 255);
  }

  // Blushing cheeks
  c.fillEllipse(72, 128, 14, 8, 255, 140, 165);
  c.fillEllipse(152, 128, 14, 8, 255, 140, 165);

  // Mouth
  if (variant === 3) { // Open surprised "O"
    c.fillCircle(112, 142, 10, 180, 40, 60);
  } else if (variant === 2 || variant === 4) { // Big open smile
    c.fillEllipse(112, 142, 18, 12, 190, 45, 65);
    c.fillEllipse(112, 146, 12, 7, 255, 120, 140);
  } else { // Classic cheeky smirk
    c.strokeLine(98, 140, 126, 142, 4, 160, 40, 50);
    c.strokeLine(126, 142, 132, 136, 4, 160, 40, 50);
  }

  return c;
}

// Draw Doraemon face
function drawDoraemon(variant = 0) {
  const c = new Canvas224();
  c.fill(240, 248, 255);

  // Red collar
  c.fillRect(60, 186, 104, 14, 230, 0, 18);
  // Golden bell
  c.fillCircle(112, 196, 14, 255, 215, 0);
  c.fillCircle(112, 198, 3, 60, 60, 60);
  c.strokeLine(102, 193, 122, 193, 2, 180, 140, 0);

  // Round blue head
  c.fillCircle(112, 104, 76, 0, 152, 224);

  // Inner white face
  c.fillEllipse(112, 116, 62, 54, 255, 255, 255);

  // Big white eyes
  c.fillEllipse(97, 68, 15, 20, 255, 255, 255);
  c.fillEllipse(127, 68, 15, 20, 255, 255, 255);

  // Eye contours
  c.strokeLine(82, 68, 82, 69, 2, 20, 20, 20);
  c.strokeLine(142, 68, 142, 69, 2, 20, 20, 20);

  // Pupils
  if (variant === 2) { // Winking left eye
    c.strokeLine(88, 68, 106, 68, 3, 20, 20, 20);
    c.fillCircle(127, 68, 6, 20, 20, 20);
    c.fillCircle(125, 66, 2, 255, 255, 255);
  } else if (variant === 3) { // Beaming closed crescent eyes
    c.strokeLine(88, 70, 97, 64, 3, 20, 20, 20);
    c.strokeLine(97, 64, 106, 70, 3, 20, 20, 20);
    c.strokeLine(118, 70, 127, 64, 3, 20, 20, 20);
    c.strokeLine(127, 64, 136, 70, 3, 20, 20, 20);
  } else { // Classic round pupils
    c.fillCircle(99, 68, 6, 20, 20, 20);
    c.fillCircle(97, 66, 2, 255, 255, 255);
    c.fillCircle(125, 68, 6, 20, 20, 20);
    c.fillCircle(123, 66, 2, 255, 255, 255);
  }

  // Red round nose
  c.fillCircle(112, 86, 11, 235, 0, 18);
  c.fillCircle(110, 83, 3, 255, 255, 255);

  // Vertical line from nose down
  c.strokeLine(112, 97, 112, 132, 3, 40, 40, 40);

  // Whiskers
  c.strokeLine(62, 98, 96, 104, 2, 30, 30, 30);
  c.strokeLine(60, 114, 96, 114, 2, 30, 30, 30);
  c.strokeLine(62, 130, 96, 124, 2, 30, 30, 30);
  c.strokeLine(128, 104, 162, 98, 2, 30, 30, 30);
  c.strokeLine(128, 114, 164, 114, 2, 30, 30, 30);
  c.strokeLine(128, 124, 162, 130, 2, 30, 30, 30);

  // Mouth
  if (variant === 1 || variant === 4) {
    c.fillEllipse(112, 142, 28, 20, 180, 20, 30);
    c.fillEllipse(112, 150, 18, 10, 255, 110, 130);
  } else {
    c.strokeLine(78, 132, 112, 146, 3, 40, 40, 40);
    c.strokeLine(112, 146, 146, 132, 3, 40, 40, 40);
  }

  return c;
}

// Draw Ninja Hattori face
function drawHattori(variant = 0) {
  const c = new Canvas224();
  c.fill(245, 240, 255);

  // Blue ninja clothes
  c.fillEllipse(112, 220, 75, 45, 59, 85, 159);
  c.strokeLine(95, 188, 112, 205, 3, 255, 255, 255);
  c.strokeLine(112, 205, 129, 188, 3, 255, 255, 255);

  // Blue cowl
  c.fillCircle(112, 110, 75, 59, 85, 159);

  // Ivory skin opening
  c.fillEllipse(112, 120, 52, 48, 252, 225, 212);

  // Ninja headband with silver metal plate
  c.fillRect(72, 60, 80, 22, 210, 215, 225);
  c.fillRect(74, 62, 76, 18, 160, 170, 185);
  c.fillCircle(112, 71, 5, 40, 45, 60);
  c.strokeLine(106, 71, 118, 71, 2, 40, 45, 60);
  c.strokeLine(112, 65, 112, 77, 2, 40, 45, 60);

  // Eyebrows
  c.strokeLine(80, 96, 98, 94, 3, 30, 30, 30);
  c.strokeLine(126, 94, 144, 96, 3, 30, 30, 30);

  // Eyes
  if (variant === 1 || variant === 3) {
    c.strokeLine(82, 112, 92, 106, 4, 30, 30, 30);
    c.strokeLine(92, 106, 102, 112, 4, 30, 30, 30);
    c.strokeLine(122, 112, 132, 106, 4, 30, 30, 30);
    c.strokeLine(132, 106, 142, 112, 4, 30, 30, 30);
  } else if (variant === 2) {
    c.fillCircle(92, 110, 8, 30, 30, 30);
    c.fillCircle(90, 108, 2, 255, 255, 255);
    c.strokeLine(124, 110, 142, 110, 4, 30, 30, 30);
  } else {
    c.fillCircle(92, 110, 8, 30, 30, 30);
    c.fillCircle(90, 108, 2, 255, 255, 255);
    c.fillCircle(132, 110, 8, 30, 30, 30);
    c.fillCircle(130, 108, 2, 255, 255, 255);
  }

  // Cute tiny button nose
  c.fillCircle(112, 118, 3, 190, 120, 110);

  // Famous signature red spiral cheeks!
  c.drawSpiral(78, 132, 11, 2.2, 2.5, 235, 75, 100);
  c.drawSpiral(146, 132, 11, 2.2, 2.5, 235, 75, 100);

  // Mouth
  if (variant === 4) {
    c.fillEllipse(112, 144, 16, 10, 180, 40, 50);
  } else {
    c.strokeLine(98, 142, 112, 147, 3, 30, 30, 30);
    c.strokeLine(112, 147, 126, 142, 3, 30, 30, 30);
  }

  return c;
}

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
  console.log("Generating 18 reference images...");
  const chars = [
    { id: "shinchan", draw: drawShinchan },
    { id: "doraemon", draw: drawDoraemon },
    { id: "hattori", draw: drawHattori }
  ];

  const generatedImages = {};

  for (const { id, draw } of chars) {
    const dir = path.join(process.cwd(), "public", "assets", "characters", id);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    generatedImages[id] = [];
    for (let i = 0; i < 6; i++) {
      const c = draw(i);
      const img = c.toRawImage();
      const fn = `ref-${String(i + 1).padStart(2, "0")}.jpg`;
      const p = path.join(dir, fn);
      await img.save(p);
      generatedImages[id].push(img);
      console.log(`Saved ${id}/${fn}`);
    }
  }

  console.log("Loading CLIP model to precompute reference embeddings...");
  const processor = await AutoProcessor.from_pretrained("Xenova/clip-vit-base-patch32");
  const model = await CLIPVisionModelWithProjection.from_pretrained("Xenova/clip-vit-base-patch32", { dtype: "q8", device: "cpu" });

  const embeddingsMap = {};
  for (const [id, imgs] of Object.entries(generatedImages)) {
    embeddingsMap[id] = [];
    for (const img of imgs) {
      const inputs = await processor(img);
      const { image_embeds } = await model(inputs);
      const normalized = Array.from(l2norm(Float32Array.from(image_embeds.data)));
      embeddingsMap[id].push(normalized);
    }
  }

  // Save to src/data/referenceEmbeddings.json and public/assets/reference-embeddings.json
  const jsonStr = JSON.stringify(embeddingsMap);
  fs.writeFileSync(path.join(process.cwd(), "src", "data", "referenceEmbeddings.json"), jsonStr);
  fs.writeFileSync(path.join(process.cwd(), "public", "assets", "reference-embeddings.json"), jsonStr);
  console.log("Wrote reference embeddings JSON to src/data and public/assets!");

  // Perform self-test validation (leave-one-out)
  let total = 0;
  let correct = 0;
  const perChar = {};

  for (const charId of Object.keys(embeddingsMap)) {
    perChar[charId] = { correct: 0, total: 0 };
    const ownEmbeds = embeddingsMap[charId];
    for (let i = 0; i < ownEmbeds.length; i++) {
      const testVec = new Float32Array(ownEmbeds[i]);
      // Compare against remaining
      let bestChar = "";
      let bestSim = -Infinity;
      for (const [candId, candEmbeds] of Object.entries(embeddingsMap)) {
        let maxSim = -Infinity;
        for (let j = 0; j < candEmbeds.length; j++) {
          if (candId === charId && i === j) continue; // leave-one-out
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
  console.log("Per character:", perChar);

  // Compute balanced baselines
  // Average inter-character similarity to ensure no character has an unfair advantage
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

  // Write baselines.ts
  const baselinesContent = `// Per-character mean raw cosine against reference set (auto-computed).
export const BASELINES: Record<string, number> = ${JSON.stringify(meanSim, null, 2)};
`;
  fs.writeFileSync(path.join(process.cwd(), "src", "data", "baselines.ts"), baselinesContent);
  console.log("Updated src/data/baselines.ts!");
}

main().catch(console.error);
