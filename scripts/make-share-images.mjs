// Makes the picture shown when the site is shared (og-image.png) and the two favicons.
// Run `npm run share` after changing the hero, the thali or the headline. Needs the internet, for the font.
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { withChrome } from "./chrome.mjs";

const PUBLIC = new URL("../public/", import.meta.url);
const FONTS = `<link rel="stylesheet" href="https://api.fontshare.com/v2/css?f[]=clash-grotesk@500,600&display=block"><link rel="stylesheet" href="https://api.fontshare.com/v2/css?f[]=switzer@400,500&display=block">`;
const page = (style, body) => `<!doctype html><meta charset="utf-8">${FONTS}<style>*{margin:0;box-sizing:border-box}body{color:#0f0e0c;overflow:hidden;-webkit-font-smoothing:antialiased}${style}</style>${body}`;

// The same background, crop and fade as .hero in src/site.css
const SHARE = page(`
  body { position: relative; width: 1200px; height: 630px; background: url(${PUBLIC}images/grain.svg) 0 0 / 240px, radial-gradient(90% 110% at 6% 0%, #fad98f 0%, transparent 62%), radial-gradient(85% 100% at 100% 100%, #f08c4e 0%, transparent 70%), #edb151; }
  .text { position: absolute; inset: 0 auto 0 64px; width: 560px; display: flex; flex-direction: column; justify-content: center; }
  .wordmark { font: 600 104px/1 "Clash Grotesk"; letter-spacing: -0.03em; }
  h1 { margin-top: 30px; font: 500 50px/1.04 "Clash Grotesk"; letter-spacing: -0.02em; text-wrap: balance; }
  .sub { max-width: 440px; margin-top: 22px; font: 400 27px/1.35 Switzer; }
  .thali { position: absolute; inset: 44px 0 0 628px; overflow: clip; mask: linear-gradient(to left, transparent, #000 16%), linear-gradient(to top, transparent, #000 22%); mask-composite: intersect; }
  .thali img { width: 740px; rotate: -8deg; }`,
`<div class="text"><p class="wordmark">Apnao</p><h1>The food you grew up with, your way</h1><p class="sub">Make your Indian recipes work for your goals</p></div>
<div class="thali"><img src="${PUBLIC}images/illustrations/thali.webp"></div>`);
const ICON = page(`body { display: grid; place-items: center; height: 100vh; background: #fafaf8; color: #f16541; font: 600 72vh/1 "Clash Grotesk"; }`, "<span>A</span>");

/** An .ico file holding one PNG. */
function ico(png, size) {
  const head = Buffer.alloc(22);
  head.writeUInt16LE(1, 2); // an icon
  head.writeUInt16LE(1, 4); // one picture
  head[6] = head[7] = size;
  head.writeUInt16LE(1, 10);
  head.writeUInt16LE(32, 12);
  head.writeUInt32LE(png.length, 14);
  head.writeUInt32LE(22, 18);
  return Buffer.concat([head, png]);
}

/** Grain makes a big PNG, and WhatsApp skips big previews. 128 colours halves it, if ffmpeg is installed. */
function shrink(png) {
  try {
    return execFileSync("ffmpeg", ["-loglevel", "error", "-i", "pipe:0", "-filter_complex", "split[a][b];[a]palettegen=max_colors=128[p];[b][p]paletteuse=dither=none", "-f", "image2pipe", "-c:v", "png", "pipe:1"], { input: png, maxBuffer: 1e8 });
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
    console.log("ffmpeg isn't installed, so og-image.png is left large");
    return png;
  }
}

const folder = mkdtempSync(join(tmpdir(), "apnao-share-"));
try {
  writeFileSync(join(folder, "share.html"), SHARE);
  writeFileSync(join(folder, "icon.html"), ICON);
  await withChrome(async (run, shoot) => {
    writeFileSync(new URL("og-image.png", PUBLIC), shrink(await shoot(`file://${folder}/share.html`, 1200, 630)));
    writeFileSync(new URL("apple-touch-icon.png", PUBLIC), await shoot(`file://${folder}/icon.html`, 180, 180));
    writeFileSync(new URL("favicon.ico", PUBLIC), ico(await shoot(`file://${folder}/icon.html`, 32, 32), 32));
  });
} finally {
  rmSync(folder, { recursive: true, force: true });
}
