// Runs code in a private, headless Google Chrome, for the scripts that draw images.
// Set CHROME to its path if it isn't found.
import { spawn } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const CHROME = process.env.CHROME ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

/** @param {(run: (expression: string) => Promise<any>) => Promise<void>} work `run` evaluates an expression in the page. */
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
    await work((expression) => new Promise((resolve, reject) => {
      ws.onmessage = (m) => { const r = JSON.parse(m.data).result; r.exceptionDetails ? reject(new Error(r.exceptionDetails.exception.description)) : resolve(r.result.value); };
      ws.send(JSON.stringify({ id: 1, method: "Runtime.evaluate", params: { expression, awaitPromise: true, returnByValue: true } }));
    }));
    ws.close();
  } finally {
    if (chrome.exitCode === null && chrome.pid) await new Promise((resolve) => { chrome.on("exit", resolve); chrome.kill(); });
    rmSync(profile, { recursive: true, force: true, maxRetries: 5 });
  }
}
