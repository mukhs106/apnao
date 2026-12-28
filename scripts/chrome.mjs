// Runs code in a private, headless Google Chrome, for the scripts that draw images.
// Set CHROME to its path if it isn't found.
import { spawn } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const CHROME = process.env.CHROME ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

/**
 * @param {(run: (expression: string) => Promise<any>, shoot: (url: string, width: number, height: number) => Promise<Buffer>) => Promise<void>} work
 * `run` evaluates an expression in the page. `shoot` opens a page and returns a PNG of it, once its fonts and pictures are in.
 */
export async function withChrome(work) {
  const profile = mkdtempSync(join(tmpdir(), "apnao-images-"));
  const chrome = spawn(CHROME, ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${profile}`, "--no-first-run", "about:blank"]);
  try {
    const port = await new Promise((resolve, reject) => {
      chrome.on("error", reject);
      chrome.stderr.on("data", (d) => { const m = /127\.0\.0\.1:(\d+)/.exec(d); if (m) resolve(m[1]); });
    });
    const page = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === "page");
    const ws = new WebSocket(page.webSocketDebuggerUrl);
    await new Promise((resolve) => { ws.onopen = resolve; });
    let id = 0;
    const waiting = new Map();
    ws.onmessage = (m) => { const r = JSON.parse(m.data); waiting.get(r.id)?.(r); waiting.delete(r.id); };
    const send = (method, params) => new Promise((resolve, reject) => {
      waiting.set(++id, (r) => (r.error ? reject(new Error(r.error.message)) : resolve(r.result)));
      ws.send(JSON.stringify({ id, method, params }));
    });
    const run = async (expression) => {
      const r = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
      if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception.description);
      return r.result.value;
    };
    const shoot = async (url, width, height) => {
      await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: false });
      await send("Page.navigate", { url });
      const loaded = "document.readyState === 'complete' && location.href !== 'about:blank'";
      while (!(await run(loaded).catch(() => false))) await new Promise((r) => { setTimeout(r, 100); });
      await run("document.fonts.ready.then(() => Promise.all([...document.images].map((i) => i.decode())))");
      return Buffer.from((await send("Page.captureScreenshot", { format: "png" })).data, "base64");
    };
    await work(run, shoot);
    ws.close();
  } finally {
    if (chrome.exitCode === null && chrome.pid) await new Promise((resolve) => { chrome.on("exit", resolve); chrome.kill(); });
    rmSync(profile, { recursive: true, force: true, maxRetries: 5 });
  }
}
