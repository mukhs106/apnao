/* global Image, OffscreenCanvas, ImageData, document -- draw() runs in the browser page */
// Makes the coloured backgrounds ("fields"): a flat colour with one ingredient drawing blown up,
// blurred and turned to loose "spray" grain. Only the demo uses them: the website's gradients are in site.css.
// Run `npm run fields` after replacing a drawing, so the backgrounds follow it.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { withChrome } from "./chrome.mjs";

const IMAGES = new URL("../public/demo/assets/images/", import.meta.url).pathname;
const FROM = `${IMAGES}cut/`, TO = `${IMAGES}fields/`;

const HALDI = "#ffc64f", PINK = "#f7abc9", STEEL = "#aed8f3", CREAM = "#fff0d2", LIME = "#d3e88f", CORAL = "#f99b7c";
const TALL = [430, 900], TILE = [240, 240];
// x and y are where the ingredient's centre sits (0 to 1), size is relative to the longer side.
const put = (name, x, y, size, rot = 0, blur = 26, reach = 46) => ({ name, x, y, size, rot, blur, reach });
const FIELDS = {
  // Your change, by the ingredient you chose. As tall as a phone: a recipe shows the bottom half.
  "change-haldi": [TALL, HALDI, put("red-lentils", 1.0, 0.94, 0.8, 0, 44, 70)],
  // Paneer and tofu are nearly white, so their fields take the masala they simmer in: chilli orange and onion.
  "change-paneer": [TALL, HALDI, put("red-lentils", 1.0, 0.72, 0.74, 0, 40, 66)],
  "change-tofu": [TALL, STEEL, put("onion", 1.1, 0.72, 0.62, 0, 26, 56)],
  "change-leaf": [TALL, LIME, put("spinach", 1.02, 0.92, 0.86, 24, 36, 70)],
  "change-onion": [TALL, PINK, put("onion", 1.05, 1.0, 0.86, 0, 24, 52)],
  "change-tomato": [TALL, CORAL, put("tomato", 1.08, 1.02, 0.8, 150, 44, 74)],
  "change-steel": [TALL, STEEL, put("yogurt", 1.0, 0.94, 0.8, 0, 44, 74)],
  // Whole screens
  welcome: [TALL, PINK, put("onion", 1.0, 0.1, 0.92, 0, 26, 56)],
  profile: [[430, 300], STEEL, put("onion", 1.02, 0.0, 1.5, 0, 26, 54)],
  // Search tiles
  "tile-tomato": [TILE, CREAM, put("tomato", 1.05, 0.0, 1.5, 0, 26, 44)],
  "tile-onion": [TILE, STEEL, put("onion", 1.08, -0.05, 1.6, 0, 14, 32)],
  "tile-leaf": [TILE, HALDI, put("spinach", 1.05, 0.08, 1.7, 200, 24, 44)],
  "tile-chana": [TILE, PINK, put("chickpeas", 1.05, -0.02, 1.7, 20, 26, 44)],
};

/** Runs in the page. Spray takes every pixel from a random nearby point, so edges break into loose grain. */
async function draw({ w, h, base, src, x, y, size, rot, blur, reach }) {
  const image = new Image();
  image.src = src;
  await image.decode();
  const pad = Math.ceil(blur * 2 + reach * 2), W = w + pad * 2, H = h + pad * 2;
  const ctx = new OffscreenCanvas(W, H).getContext("2d");
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, W, H);
  ctx.filter = `blur(${blur}px)`;
  ctx.translate(pad + x * w, pad + y * h);
  ctx.rotate((rot * Math.PI) / 180);
  const s = size * Math.max(w, h);
  ctx.drawImage(image, -s / 2, -s / 2, s, s);
  const from = ctx.getImageData(0, 0, W, H).data, out = new ImageData(w, h);
  let seed = 7; // the same grain every run
  const random = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  for (let py = 0; py < h; py++) for (let px = 0; px < w; px++) {
    const angle = random() * 2 * Math.PI, r = reach * 0.45 * Math.sqrt(-2 * Math.log(1 - random() * 0.985));
    const i = (Math.round(py + pad + Math.sin(angle) * r) * W + Math.round(px + pad + Math.cos(angle) * r)) * 4, o = (py * w + px) * 4;
    out.data[o] = from[i]; out.data[o + 1] = from[i + 1]; out.data[o + 2] = from[i + 2]; out.data[o + 3] = 255;
  }
  const canvas = Object.assign(document.createElement("canvas"), { width: w, height: h });
  canvas.getContext("2d").putImageData(out, 0, 0);
  return canvas.toDataURL("image/webp", 0.82);
}

mkdirSync(TO, { recursive: true });
await withChrome(async (run) => {
  for (const [file, [[w, h], base, { name, ...at }]] of Object.entries(FIELDS)) {
    const src = `data:image/webp;base64,${readFileSync(`${FROM}${name}.webp`, "base64")}`;
    const url = await run(`(${draw})(${JSON.stringify({ w, h, base, src, ...at })})`);
    const data = Buffer.from(url.split(",")[1], "base64");
    writeFileSync(`${TO}${file}.webp`, data);
    console.log(`${file} ${Math.round(data.length / 1024)} KB`);
  }
});
