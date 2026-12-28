// Draws the website's own ingredient illustrations into public/images/illustrations/: leaf, onion, thali.
// Cut-paper shapes with film grain: the same fine grain over the whole drawing, never heavier at an edge.
// The demo keeps its own drawings in public/demo/assets/images/cut/. Run with `npm run illustrations`.
// Placeholders until the founder's hand-drawn versions replace them.
/* global Image, document -- render() runs in the browser page */
import { mkdirSync, writeFileSync } from "node:fs";
import { withChrome } from "./chrome.mjs";

const OUT = new URL("../public/images/illustrations/", import.meta.url).pathname;
let seed = 11;
const random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const wobble = (amount) => (random() * 2 - 1) * amount;

/** A hand-cut round: straight sides, slightly uneven. */
function round(cx, cy, r, sides, uneven = 0.02, turn = 0) {
  return Array.from({ length: sides }, (_, i) => {
    const a = turn + ((i + wobble(0.12)) / sides) * 2 * Math.PI, d = r * (1 + wobble(uneven));
    return [cx + Math.cos(a) * d, cy + Math.sin(a) * d];
  });
}
const pts = (points) => points.map((p) => p.map((n) => n.toFixed(1)).join()).join(" ");
const shift = (points, dx, dy) => points.map(([x, y]) => [x + dx, y + dy]);
const poly = (points, fill, extra = "") => `<polygon points="${typeof points === "string" ? points : pts(points)}" fill="${fill}" ${extra}/>`;
/** A gradient from the top left (light) to the bottom right (dark). */
const fade = (id, ...stops) => `<linearGradient id="${id}" x1=".12" y1=".08" x2=".88" y2=".92">${stops.map((c, i) => `<stop offset="${i / (stops.length - 1)}" stop-color="${c}"/>`).join("")}</linearGradient>`;
const svg = (defs, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="800" height="800"><defs>${defs}</defs>${body}</svg>`;

function leaf() {
  // Two flat halves give the fold. No soft shading: the grain is the only texture.
  return svg("", [
    poly("91,136 109,136 107,194 94,194", "#529e47"),
    poly("91,136 100,136 100,194 94,194", "#67b054"),
    poly("100,8 62,34 44,74 50,112 72,136 100,144", "#79c060"),
    poly("100,8 138,34 156,74 149,112 128,136 100,144", "#5fae50"),
    poly("98,28 102,28 106,146 94,146", "#cbe36b"),
    poly("97,72 66,52 64,57 96,82", "#cbe36b"), poly("103,72 134,52 137,57 104,82", "#cbe36b"),
    poly("96,108 62,88 60,93 95,118", "#cbe36b"), poly("104,108 139,88 141,93 105,118", "#cbe36b"),
  ].join(""));
}

function onion() {
  // Outside to centre: each ring its own thickness, and lighter as they go in.
  const rings = [[92, "#7f1a55", "#932365"], [83, "#ee9cc3", "#e27fb0"], [73.5, "#b13079", "#982667"], [61, "#f5b9d5", "#ec9ac2"],
    [54.5, "#cb3f87", "#b13079"], [42, "#f9cfe1", "#f2b3d0"], [36, "#dc4c92", "#cb3f87"], [25.5, "#fce0ec", "#f7c9de"], [18, "#e98bb8", "#dc6ba3"], [11, "#fff4f9", "#fce0ec"], [4.5, "#e98bb8", "#dc6ba3"]];
  const defs = rings.map(([, a, b], i) => fade(`r${i}`, a, b)).join("");
  return svg(defs, rings.map(([r], i) => {
    const cx = 100 + wobble(1.6), cy = 100 + wobble(1.6), shape = round(cx, cy, r, 11, 0.022, 0.2 + i * 0.05);
    // A sliver of shade up and left of each layer makes it sit below the ring around it.
    const lip = i && r > 6 ? poly(shift(shape, -1.5, -1.7), "#5e0f3f", 'opacity=".3"') : "";
    return lip + poly(shape, `url(#r${i})`);
  }).join(""));
}

function katori(cx, cy, r, id, food) {
  return [
    poly(round(cx + 4, cy + 5.5, r * 1.02, 14), "#4d565d", 'opacity=".42"'),
    poly(round(cx, cy, r, 14), "url(#steel)"),
    poly(round(cx, cy, r * 0.89, 14), "url(#inside)"),
    `<g clip-path="url(#${id})">${food}</g>`,
  ].join("");
}
function thali() {
  const bowls = { dal: [65, 61, 35], sabzi: [138, 65, 35], rice: [139, 137, 35] };
  const surface = Object.fromEntries(Object.entries(bowls).map(([k, [x, y, r]]) => [k, round(x + 0.6, y + 1, r * 0.8, 13)]));
  const defs = fade("rim", "#f6f7f8", "#c3c9ce", "#eef0f2", "#969fa6") + fade("well", "#a9b1b8", "#cdd2d6", "#e2e5e8") + fade("steel", "#ffffff", "#c9ced3", "#848d95")
    + fade("inside", "#6f7981", "#a8b0b6", "#dfe3e6") + fade("dal", "#f9ae4c", "#f18a36", "#e2702a") + fade("sabzi", "#67b054", "#529e47", "#3f8a3c") + fade("rice", "#ffffff", "#fbf6ea", "#ebe0c6") + fade("roti", "#f5d5a0", "#e9bb78", "#d79d58")
    + Object.entries(surface).map(([k, s]) => `<clipPath id="${k}-food">${poly(s, "#000")}</clipPath>`).join("");
  const near = ([x, y, r], spread) => { const a = random() * 6.283, d = Math.sqrt(random()) * r * spread; return [x + Math.cos(a) * d, y + Math.sin(a) * d]; };
  const bits = (at, n, spread, draw) => Array.from({ length: n }, () => draw(...near(at, spread))).join("");
  const dal = poly(surface.dal, "url(#dal)")
    + bits(bowls.dal, 17, 0.7, (x, y) => poly(round(x, y, 2.7, 6), "#ffc873"))
    + bits(bowls.dal, 9, 0.66, (x, y) => poly(round(x, y, 1, 5), "#5c2a14"))
    + poly("52,59 60,54 74,57 81,64 73,62 61,60", "#c93a25") + poly("81,64 85,63 82,67", "#529e47")
    + poly("61,72 66,68 71,72 67,77 62,77", "#79c060");
  const sabzi = poly(surface.sabzi, "url(#sabzi)")
    + bits(bowls.sabzi, 15, 0.72, (x, y) => poly(round(x, y, 4.4, 6, 0.2), random() > 0.5 ? "#79c060" : "#357a35"))
    + [[126, 56, 0.2], [143, 60, 0.6], [132, 74, 0.1]].map(([x, y, t]) => poly(round(x + 1, y + 1.5, 7, 4, 0.03, t), "#eeba5e") + poly(round(x, y, 6.4, 4, 0.03, t), "#fefdf6")).join("");
  const rice = poly(surface.rice, "url(#rice)")
    + bits(bowls.rice, 40, 0.74, (x, y) => { const a = random() * 3.14, u = Math.cos(a) * 3.3, v = Math.sin(a) * 3.3; return poly([[x - u, y - v], [x + v * 0.32, y - u * 0.32], [x + u, y + v], [x - v * 0.32, y + u * 0.32]], random() > 0.45 ? "#ddcfae" : "#ffffff"); })
    + poly("135,136 140,128 146,134 143,142 137,143", "#79c060");
  // The roti, folded once
  const flat = round(66, 135, 39, 14, 0.02, 0.1);
  const fold = "26,128 36,108 56,97 80,98 98,112 106,136 88,143 58,142 32,138";
  const spots = [[48, 113, 4.2], [67, 106, 5.2], [84, 114, 3.8], [59, 126, 4.8], [78, 130, 4.4], [94, 128, 3], [39, 129, 2.8], [52, 154, 3.4], [71, 160, 4.2], [87, 152, 3]];
  const roti = poly(shift(flat, 3.5, 5), "#4d565d", 'opacity=".42"') + poly(flat, "#dba561") + poly(shift(fold.split(" ").map((p) => p.split(",").map(Number)), 1, 3.5), "#b97f3f") + poly(fold, "url(#roti)")
    + spots.map(([x, y, r]) => poly(round(x, y, r, 7, 0.18), "#b56a33") + poly(round(x - 0.4, y - 0.3, r * 0.5, 6, 0.2), "#8d4a22")).join("");
  return svg(defs, [
    poly(round(100, 100, 97, 24, 0.006), "url(#rim)"),
    poly(round(100, 100, 90, 24, 0.006), "#7f8990"),
    poly(round(100.6, 101, 88.5, 24, 0.006), "url(#well)"),
    poly("22,74 40,40 74,20 60,52 40,84", "#ffffff", 'opacity=".28"'),
    roti, katori(...bowls.dal, "dal-food", dal), katori(...bowls.sabzi, "sabzi-food", sabzi), katori(...bowls.rice, "rice-food", rice),
  ].join(""));
}

/** Runs in the page: draws the SVG, then adds the same amount of grain to every painted pixel. */
async function render(svgText, size, amount) {
  const image = new Image();
  image.src = `data:image/svg+xml,${encodeURIComponent(svgText)}`;
  await image.decode();
  const canvas = Object.assign(document.createElement("canvas"), { width: size, height: size });
  const ctx = canvas.getContext("2d");
  ctx.drawImage(image, 0, 0, size, size);
  const data = ctx.getImageData(0, 0, size, size);
  let s = 7;
  const random = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  for (let i = 0; i < data.data.length; i += 4) {
    const n = (random() + random() - 1) * amount;
    for (let c = 0; c < 3; c++) data.data[i + c] += n;
  }
  ctx.putImageData(data, 0, 0);
  return canvas.toDataURL("image/webp", 0.88);
}

mkdirSync(OUT, { recursive: true });
await withChrome(async (run) => {
  for (const [name, art, size, amount] of [["leaf", leaf(), 480, 46], ["onion", onion(), 480, 46], ["thali", thali(), 640, 40]]) {
    const url = await run(`(${render})(${JSON.stringify(art)}, ${size}, ${amount})`);
    writeFileSync(`${OUT}${name}.webp`, Buffer.from(url.split(",")[1], "base64"));
    console.log(name);
  }
});
