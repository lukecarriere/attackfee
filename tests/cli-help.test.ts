// attackfee-agent-pay and attackfee-mcp: --help and -h print usage and exit 0
// before any request or listening socket. Callers (shells, package bins) depend on that.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const GUARD = new URL("./cli-help-guard.mjs", import.meta.url).href;

// Package bin files (packages/*/package.json "bin"), built before the test run.
const BINS: [string, string][] = [
  ["attackfee-agent-pay", "packages/agent/dist/agent-pay.js"],
  ["attackfee-mcp", "packages/mcp/dist/index.js"],
];

function run(script: string, flag: string) {
  return new Promise<{ code: number | null; out: string; err: string; ms: number }>((resolve, reject) => {
    const started = Date.now();
    const child = spawn(process.execPath, ["--import", GUARD, script, flag], {
      cwd: ROOT,
      stdio: ["ignore", "pipe", "pipe"],
    });
    let out = "";
    let err = "";
    const timer = setTimeout(() => {
      child.kill("SIGKILL");
      reject(new Error(script + " " + flag + " timed out\n" + out + "\n" + err));
    }, 2000);
    child.stdout.on("data", (d) => { out += d; });
    child.stderr.on("data", (d) => { err += d; });
    child.on("error", (e) => { clearTimeout(timer); reject(e); });
    child.on("exit", (code) => {
      clearTimeout(timer);
      resolve({ code, out, err, ms: Date.now() - started });
    });
  });
}

for (const [name, script] of BINS) {
  for (const flag of ["--help", "-h"]) {
    test(name + " " + flag + " prints usage and does not fetch or listen", async () => {
      const r = await run(script, flag);
      assert.equal(r.code, 0, r.err + r.out);
      assert.match(r.out, /^Usage: /);
      assert.match(r.out, new RegExp(name));
      assert.equal(r.err.includes("fetch called"), false, r.err);
      assert.equal(r.err.includes("listen called"), false, r.err);
      assert.ok(r.ms < 1500, "exited in " + r.ms + "ms");
    });
  }
}
