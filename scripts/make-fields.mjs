/* global Image, OffscreenCanvas, ImageData, document -- draw() runs in the browser page */
// Makes the colour backgrounds ("fields") in public/demo/assets/images/fields/.
// Each is a flat colour with one ingredient drawing blown up, blurred and sprayed into grain.
// Run `npm run fields` after replacing a drawing in ../cut, so the backgrounds follow it.
// Needs Google Chrome, which does the drawing. Set CHROME to its path if it isn't found.
import { spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const IMAGES = new URL("../public/demo/assets/images/", import.meta.url).pathname;
const CHROME = process.env.CHROME ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

const HALDI = "#ffc64f", PINK = "#f7abc9", STEEL = "#aed8f3", CREAM = "#fff0d2", LIME = "#d3e88f", CORAL = "#f99b7c";
const TALL = [430, 900], WIDE = [1440, 840], HALF = [780, 840], TILE = [240, 240];
// x and y are where the ingredient's centre sits (0 to 1), size is relative to the longer side.
const put = (name, x, y, size, rot = 0, blur = 26, reach = 46) => ({ name, x, y, size, rot, blur, reach });
const FIELDS = {
  // Your change, by the ingredient you chose. As tall as a phone: a recipe shows the bottom half.
  "change-haldi": [TALL, HALDI, put("red-lentils", 1.0, 0.94, 0.8, 0, 44, 70)],
  "change-paneer": [TALL, HALDI, put("paneer", 0.98, 0.9, 0.86, 14, 46, 74)],
  "change-tofu": [TALL, STEEL, put("tofu", 0.98, 0.86, 0.98, 0, 40, 74)],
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
  // Website
  "site-hero": [HALF, HALDI, put("onion", 1.04, -0.04, 1.16, 0, 34, 80)],
  "site-tofu": [WIDE, STEEL, put("tofu", 1.0, 0.75, 1.15, 0, 76, 130)],
  "site-paneer": [WIDE, HALDI, put("paneer", 1.0, 0.82, 1.05, 14, 80, 130)],
  "site-onion": [HALF, PINK, put("onion", 0.0, 1.0, 1.5, 0, 38, 90)],
  "site-waitlist": [WIDE, STEEL, put("spinach", 1.0, 0.02, 0.92, 215, 56, 120)],
};

/** Runs in the page. Every pixel is taken from a random nearby point, so edges break into loose grain. */
async function draw({ w, h, base, src, x, y, size, rot, blur, reach }) {
  const image = new Image();
  image.src = src;
  await image.decode();
  const pad = blur * 2 + reach * 2, W = w + pad * 2, H = h + pad * 2;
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

const profile = mkdtempSync(join(tmpdir(), "fields-"));
const chrome = spawn(CHROME, ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${profile}`, "--no-first-run", "about:blank"]);
try {
  const port = await new Promise((resolve, reject) => {
    chrome.on("error", reject);
    chrome.stderr.on("data", (d) => { const m = /127\.0\.0\.1:(\d+)/.exec(d); if (m) resolve(m[1]); });
  });
  const page = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === "page");
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((resolve) => { ws.onopen = resolve; });
  const run = (expression) => new Promise((resolve, reject) => {
    ws.onmessage = (m) => { const r = JSON.parse(m.data).result; r.exceptionDetails ? reject(new Error(r.exceptionDetails.exception.description)) : resolve(r.result.value); };
    ws.send(JSON.stringify({ id: 1, method: "Runtime.evaluate", params: { expression, awaitPromise: true, returnByValue: true } }));
  });
  mkdirSync(`${IMAGES}fields`, { recursive: true });
  for (const [file, [[w, h], base, { name, ...at }]] of Object.entries(FIELDS)) {
    const src = `data:image/webp;base64,${readFileSync(`${IMAGES}cut/${name}.webp`, "base64")}`;
    const url = await run(`(${draw})(${JSON.stringify({ w, h, base, src, ...at })})`);
    const data = Buffer.from(url.split(",")[1], "base64");
    writeFileSync(`${IMAGES}fields/${file}.webp`, data);
    console.log(`${file} ${Math.round(data.length / 1024)} KB`);
  }
  ws.close();
} finally {
  await new Promise((resolve) => { chrome.on("exit", resolve); chrome.kill(); });
  rmSync(profile, { recursive: true, force: true, maxRetries: 5 });
}
