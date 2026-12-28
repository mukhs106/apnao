// Draws the website's own ingredient illustrations into public/images/illustrations/.
// Flat cut-paper shapes with film grain at 10%: fine, and the same all over.
// Also makes grain.webp, the same grain as a see-through tile for the hero and the swap tiles.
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
  // Outside to centre: each ring one flat colour and its own thickness, lighter as they go in.
  const rings = [[92, "#892060"], [83, "#e88eb9"], [73.5, "#a52c70"], [61, "#f1aacb"], [54.5, "#be377f"], [42, "#f6c1d8"], [36, "#d44489"], [25.5, "#fad5e5"], [18, "#e37bad"], [11, "#fef0f5"], [4.5, "#e37bad"]];
  return svg("", rings.map(([r, fill], i) => {
    const cx = 100 + wobble(1.6), cy = 100 + wobble(1.6), shape = round(cx, cy, r, 11, 0.022, 0.2 + i * 0.05);
    // A darker sliver up and left of each layer makes it sit below the ring around it.
    const lip = i && r > 6 ? poly(shift(shape, -1.5, -1.7), "#5e0f3f", 'opacity=".3"') : "";
    return lip + poly(shape, fill);
  }).join(""));
}

const tomato = () => svg("", [
  poly("100,46 138,54 170,78 186,116 176,154 146,180 104,190 60,182 28,156 14,118 28,80 62,54", "#f16541"),
  poly("170,78 186,116 176,154 146,180 104,190 72,185 116,172 148,142 160,106 156,68", "#dc4d34"),
  poly("40,92 56,76 68,78 52,96 46,114 37,110", "#f98058"),
  poly("100,72 84,64 64,76 68,58 44,48 72,44 78,20 94,36 108,8 114,36 136,24 130,46 158,54 132,60 138,78 116,66", "#54a246"),
  poly("100,72 98,50 108,8 114,36 136,24 130,46 158,54 132,60 138,78 116,66", "#458b3b"),
].join(""));
/** A cut block: flat top, lighter left side, darker right side. */
const block = (top, left, right) => svg("", [poly(top[0], top[1]), poly(left[0], left[1]), poly(right[0], right[1])].join(""));
const paneer = () => block(["100,24 176,58 104,96 24,56", "#fdeec6"], ["24,56 104,96 102,180 32,140", "#f5d28b"], ["104,96 176,58 170,140 102,180", "#edb151"]);
const tofu = () => block(["106,44 190,74 94,112 10,78", "#ffe6c0"], ["10,78 94,112 94,162 14,124", "#f9c27a"], ["94,112 190,74 186,122 94,162", "#f4a851"]);

/** Steel, as flat facets: each side takes one shade, lightest towards the top left. */
const STEEL = ["#7d878f", "#98a2aa", "#b4bcc3", "#ccd2d7", "#e2e6e9", "#f7f8f9"];
function ring(cx, cy, outer, inner, sides, flip = false) {
  const at = (r, i) => { const a = (i / sides) * 2 * Math.PI + 0.1; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; };
  return Array.from({ length: sides }, (_, i) => {
    const light = Math.cos(((i + 0.5) / sides) * 2 * Math.PI + 0.1 - (flip ? 0.785 : -2.356));
    const shade = STEEL[Math.max(0, Math.min(5, Math.round(((light + 1) / 2) * 4.6 + (i % 2 ? 0.35 : 0))))];
    // A hair of overlap, so no gap shows between facets
    return poly([at(outer, i), at(outer, i + 1.02), at(inner, i + 1.02), at(inner, i)], shade);
  }).join("");
}

function thali() {
  const R = 52, bowls = { sabzi: [90, 192], dal: [147, 103], palak: [253, 103], rice: [310, 192] };
  const clips = Object.entries(bowls).map(([k, [x, y]]) => `<clipPath id="${k}">${poly(round(x, y, R * 0.8, 16, 0.008), "#000")}</clipPath>`).join("");
  const near = ([x, y], spread) => { const a = random() * 6.283, d = Math.sqrt(random()) * R * spread; return [x + Math.cos(a) * d, y + Math.sin(a) * d]; };
  /** Spread n things over a bowl without piling them up. */
  const scatter = (at, n, spread, gap, draw) => {
    const placed = [];
    for (let tries = 0; placed.length < n && tries < 900; tries++) {
      const q = near(at, spread);
      if (placed.every((o) => Math.hypot(o[0] - q[0], o[1] - q[1]) > gap)) placed.push(q);
    }
    return placed.map((q, i) => draw(q[0], q[1], i)).join("");
  };
  const turn = (points, cx, cy, a, k = 1) => points.map(([x, y]) => [cx + (x * Math.cos(a) - y * Math.sin(a)) * k, cy + (x * Math.sin(a) + y * Math.cos(a)) * k]);
  const sprig = (x, y, a, k = 1) => [-0.9, 0, 0.9].map((t, i) => poly(turn([[0, 0], [-3.4, -5], [-2, -9.5], [0, -8], [2, -9.5], [3.4, -5]], x, y, a + t, k), i === 1 ? "#54a246" : "#79c060")).join("");
  const cube = (x, y, a, k) => poly(turn([[-7, -5], [6, -7], [8, 5], [-5, 8]], x + 1.6, y + 2.6, a, k), "#edb151") + poly(turn([[-7, -5], [6, -7], [8, 5], [-5, 8]], x, y, a, k), "#fff6df");
  const food = {
    sabzi: (c) => poly(round(...c, R * 0.82, 14), "#d98a2b")
      + scatter(c, 9, 0.72, 15, (x, y, i) => {
        const a = random() * 6;
        if (i % 3 === 0) return [[-5, -3], [4, -5], [6, 3], [-2, 6]].map(([dx, dy], n) => poly(round(x + dx, y + dy, 6.6, 7, 0.14), n % 2 ? "#f7cf6b" : "#ffe19a")).join("") + poly(round(x, y + 1, 4, 6, 0.1), "#e7ab3e");
        if (i % 3 === 1) return poly(turn([[-8, -6], [7, -7], [9, 5], [-6, 8]], x, y, a), "#e9a92f") + poly(turn([[-8, -6], [7, -7], [5, 0], [-7, 1]], x, y, a), "#f8c95a");
        return poly(round(x, y, 7.4, 8, 0.06), "#e2602c") + poly(round(x - 0.6, y - 0.8, 4.4, 7, 0.08), "#f58a4a");
      }) + scatter(c, 9, 0.7, 11, (x, y) => poly(round(x, y, 3.6, 7), "#6fae3d") + poly(round(x - 0.8, y - 0.9, 1.7, 5), "#b5da6a"))
      + sprig(c[0] + 5, c[1] - 9, 0.4),
    dal: (c) => poly(round(...c, R * 0.82, 14), "#ee8a2c") + poly(round(c[0] - 4, c[1] - 5, R * 0.62, 11, 0.07), "#f7a03a") + poly(round(c[0] - 9, c[1] - 9, R * 0.3, 9, 0.1), "#fbb654")
      + scatter(c, 26, 0.74, 6.6, (x, y) => poly(round(x, y, 3, 6, 0.1), "#ffcf7a"))
      + scatter(c, 13, 0.7, 8, (x, y) => poly(round(x, y, 1.1, 5), "#5c2a14"))
      + poly(turn([[-17, 1], [-10, -5], [2, -6], [15, 0], [20, 6], [8, 4], [-6, 3]], c[0] + 1, c[1] - 1, 0.15), "#a82a1c") + poly(turn([[-17, 1], [-10, -5], [2, -6], [15, 0], [4, -2], [-8, -1]], c[0] + 1, c[1] - 1, 0.15), "#d6432d")
      + sprig(c[0] - 8, c[1] + 18, -0.5) + sprig(c[0] + 15, c[1] - 14, 0.8, 0.8),
    palak: (c) => poly(round(...c, R * 0.82, 14), "#2f7a36")
      + scatter(c, 24, 0.78, 8, (x, y, i) => poly(round(x, y, 6.6, 7, 0.24), ["#3f9440", "#276b30", "#54a246"][i % 3]))
      + [[-15, -9, 0.2, 1.05], [10, -15, 0.7, 0.95], [16, 9, 0.1, 1.05], [-6, 14, 0.9, 1]].map(([dx, dy, a, k]) => cube(c[0] + dx, c[1] + dy, a, k)).join("")
      + poly(turn([[-12, 0], [-4, -3], [6, 1], [12, -2], [6, 4], [-4, 1]], c[0] + 1, c[1] - 1, 0.4), "#d3e88f"),
    rice: (c) => poly(round(...c, R * 0.82, 14), "#efe5cd") + poly(round(c[0] - 3, c[1] - 4, R * 0.64, 12, 0.05), "#fbf5e6")
      + scatter(c, 88, 0.77, 4.4, (x, y, i) => poly(turn([[-4.6, 0], [-1, -1.5], [4.6, 0], [1, 1.5]], x, y, random() * 3.14), ["#ffffff", "#dfd0a9", "#fffaf0"][i % 3]))
      + sprig(c[0] + 1, c[1] + 4, 0.1, 1.15) + scatter(c, 5, 0.6, 14, (x, y) => poly(round(x, y, 1.3, 5), "#5c2a14")),
  };
  const katori = ([k, c]) => poly(round(c[0] + 6, c[1] + 8, R * 1.02, 16, 0.006), "#9aa4ab") + ring(c[0], c[1], R, R * 0.86, 16) + ring(c[0], c[1], R * 0.87, R * 0.77, 16, true) + `<g clip-path="url(#${k})">${food[k](c)}</g>`;

  // The roti, folded in half over itself
  const under = turn([[-78, 0], [-70, -26], [-46, -46], [-10, -54], [28, -48], [60, -30], [78, -2], [70, 10], [30, 16], [-20, 17], [-64, 12]], 157, 277, 0.2, 1.08);
  const over = turn([[-74, 14], [-68, -12], [-44, -34], [-8, -42], [28, -37], [58, -18], [74, 12], [66, 21], [30, 27], [-22, 28], [-62, 23]], 153, 289, 0.2, 1.08);
  const spots = [[-52, -4, 5], [-34, -22, 6.4], [-12, -8, 5], [-6, -31, 4.2], [14, -20, 6.6], [32, -2, 5.4], [40, -20, 4.4], [56, 4, 5], [-32, 12, 5.6], [2, 14, 6], [26, 17, 4], [-52, 13, 3.4], [-20, -30, 3], [48, 14, 3.4]];
  const roti = poly(shift(under, 5, 8), "#9aa4ab") + poly(under, "#d79a55") + poly(shift(over, 0, 5), "#b97f3f") + poly(over, "#efc588")
    + poly(turn([[-68, -10], [-44, -34], [-8, -42], [28, -37], [54, -20], [20, -26], [-20, -24], [-50, -8]], 153, 289, 0.2, 1.08), "#f8d9a6")
    + spots.map(([dx, dy, r]) => { const [[x, y]] = turn([[dx, dy]], 153, 289, 0.2, 1.08); return poly(round(x, y, r, 8, 0.2), "#c98044") + poly(round(x + 0.5, y + 0.3, r * 0.6, 7, 0.22), "#8d4a22"); }).join("");

  const onionSlice = (x, y, r) => poly(round(x + 3, y + 5, r, 13, 0.01), "#9aa4ab") + [[1, "#a52c70"], [0.89, "#fbe3ee"], [0.74, "#d98ab4"], [0.67, "#fdf0f6"], [0.5, "#d98ab4"], [0.43, "#fbe3ee"], [0.25, "#d98ab4"], [0.18, "#fdf0f6"]].map(([k, f]) => poly(round(x, y, r * k, 13, 0.012, 0.2), f)).join("");
  const cucumber = (x, y, r) => poly(round(x + 3, y + 5, r, 13, 0.01), "#9aa4ab") + poly(round(x, y, r, 13, 0.01), "#458b3b") + poly(round(x, y, r * 0.88, 13, 0.01), "#d9efae") + poly(round(x, y, r * 0.6, 10, 0.04), "#c2e28a")
    + Array.from({ length: 8 }, (_, i) => { const a = i * 0.785 + 0.2; return poly(turn([[0, -3.4], [1.4, 0], [0, 3.4], [-1.4, 0]], x + Math.cos(a) * r * 0.42, y + Math.sin(a) * r * 0.42, a + 1.57), "#f6fbe4"); }).join("");
  const wedge = poly("262,325 318,300 316,322 298,341 274,344", "#9aa4ab") + poly("258,319 314,292 313,314 294,334 270,337", "#dc4d34") + poly("258,319 314,292 306,306 288,320 268,325", "#f98058") + poly("272,317 286,310 283,318 274,321", "#ffd9a0") + poly("290,308 303,301 299,308 290,314", "#ffd9a0");

  return svg(clips, [
    ring(200, 200, 194, 178, 30),
    ring(200, 200, 179, 170, 30, true),
    poly(round(200, 200, 171, 30, 0.002), "#c6cdd3"),
    // Light caught by the steel
    poly("52,120 92,70 150,38 200,30 128,78 78,136 40,200 34,170", "#dde2e6"), poly("366,250 340,300 296,342 250,362 306,306 342,246 368,214", "#b3bcc3"), poly("196,140 262,150 252,226 214,250 176,200", "#d5dade"),
    ...Object.entries(bowls).map(katori), roti, cucumber(284, 266, 25), cucumber(313, 287, 22), onionSlice(262, 299, 27), `<g transform="translate(10 21) rotate(3 285 320)">${wedge}</g>`,
  ].join("")).replace('viewBox="0 0 200 200" width="800" height="800"', 'viewBox="0 0 400 400" width="1200" height="1200"');
}

/** Film grain: how far each pixel may move from its own colour. 0.1 is 10%. Keep it between 0.08 and 0.12. */
const GRAIN = 0.1;

/** Runs in the page: draws the SVG, then adds the same amount of grain to every painted pixel. */
async function render(svgText, size, grain) {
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
    const n = (random() - 0.5) * 255 * grain;
    for (let c = 0; c < 3; c++) data.data[i + c] += n;
  }
  ctx.putImageData(data, 0, 0);
  return canvas.toDataURL("image/webp", 0.86);
}
/** Runs in the page: the grain alone, as see-through dark brown and white specks. Shown at half size, so it stays fine on sharp screens. */
function grainTile(size, grain) {
  const canvas = Object.assign(document.createElement("canvas"), { width: size, height: size });
  const ctx = canvas.getContext("2d"), data = ctx.createImageData(size, size);
  let s = 7;
  const random = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  for (let i = 0; i < data.data.length; i += 4) {
    const n = random() * 2 - 1;
    data.data.set(n > 0 ? [255, 255, 255] : [90, 44, 8], i);
    data.data[i + 3] = Math.round(Math.abs(n) * 6) / 6 * 255 * grain;
  }
  ctx.putImageData(data, 0, 0);
  return canvas.toDataURL("image/webp", 1);
}

mkdirSync(OUT, { recursive: true });
const ART = { leaf: [leaf(), 480], onion: [onion(), 480], tomato: [tomato(), 480], paneer: [paneer(), 480], tofu: [tofu(), 480], thali: [thali(), 1200] };
await withChrome(async (run) => {
  const save = async (name, expression) => {
    writeFileSync(`${OUT}${name}.webp`, Buffer.from((await run(expression)).split(",")[1], "base64"));
    console.log(name);
  };
  for (const [name, [art, size]] of Object.entries(ART)) await save(name, `(${render})(${JSON.stringify(art)}, ${size}, ${GRAIN})`);
  await save("grain", `(${grainTile})(320, ${GRAIN})`);
});
