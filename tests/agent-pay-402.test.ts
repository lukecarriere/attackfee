// examples/agent-pay-402 end to end on the attackfee-site worker (wrangler dev --local, no deploy).
// The allowlist is the production mint URL. The worker's mint fetches and the example's mint
// fetches both go to the loopback keyset mint (CASHU_FETCH_PROXY / ATTACKFEE_MINT_PROXY), so
// nothing reaches a real mint and nothing is spent. fund.mjs fills the wallet file from a test-mint
// quote, pay.mjs pays a 402 from it, redeems and re-sends the write. Also R6: the 402 body and the
// manifest say how to pay.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawn, type ChildProcess } from "node:child_process";
import { chmodSync, mkdtempSync, readFileSync, rmSync, statSync, unlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createServer } from "node:http";
import { fileURLToPath } from "node:url";
import { startKeysetMint, type KeysetMint } from "../packages/settlement-ln/src/keyset-mint.ts";
import { decodeTokenV4, encodePaymentRequest, encodeTokenV4 } from "../packages/settlement-ln/src/cashu.ts";
import { cashuPayer } from "../packages/agent/src/cashu-payer.ts";
import { secretY } from "../packages/settlement-ln/src/cashu-crypto.ts";
import { toHex } from "../packages/protocol/src/bytes.ts";
import { ensureWidgetDist } from "./ensure-widget.ts";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const EX = ROOT + "examples/agent-pay-402/";
const MINT = "https://mint.minibits.cash/Bitcoin";
const SECRET = "agent-pay-402-test-secret-0001";
const STEPS_N = 4;

let wr: ChildProcess;
let base = "";
let wrLog = "";
let mint: KeysetMint;
let dir = "";

/** A free port in 8800-8809 (team rule for local servers). */
async function freePort(): Promise<number> {
  for (let p = 8800; p <= 8809; p++) {
    const ok = await new Promise<boolean>((r) => { const s = createServer(); s.once("error", () => r(false)); s.listen(p, "127.0.0.1", () => s.close(() => r(true))); });
    if (ok) return p;
  }
  throw new Error("no free port in 8800-8809");
}

before(async () => {
  ensureWidgetDist(ROOT);
  execFileSync(process.execPath, [ROOT + "website/build.mjs"], { cwd: ROOT });
  execFileSync(process.execPath, [ROOT + "packages/edge-cf/build.mjs"], { cwd: ROOT });
  mint = await startKeysetMint({ quotes: true });
  dir = mkdtempSync(join(tmpdir(), "attackfee-agent-pay-"));
  writeFileSync(ROOT + ".dev.vars", `SITE_SECRET="${SECRET}"\nATTACKFEE_TEST_HOOKS=1\nL402_ENABLED=1\nCASHU_MINTS=["${MINT}"]\nCASHU_FETCH_PROXY="${mint.url}"\n`, { mode: 0o600 });
  const port = await freePort();
  const persist = mkdtempSync(join(tmpdir(), "attackfee-agent-pay-do-"));
  wr = spawn(ROOT + "node_modules/.bin/wrangler", ["dev", "--local", "--ip", "127.0.0.1", "--port", String(port), "--persist-to", persist, "--show-interactive-dev-session=false"], {
    cwd: ROOT,
    env: { ...process.env, WRANGLER_SEND_METRICS: "false", CI: "1" },
    stdio: ["ignore", "pipe", "pipe"],
  });
  await new Promise<void>((resolve, reject) => {
    const t = setTimeout(() => reject(new Error("wrangler dev did not start:\n" + wrLog)), 90_000);
    const on = (c: Buffer) => { wrLog += c.toString(); if (/Ready on http/.test(wrLog)) { clearTimeout(t); resolve(); } };
    wr.stdout!.on("data", on);
    wr.stderr!.on("data", on);
    wr.on("exit", (code) => { clearTimeout(t); reject(new Error("wrangler dev exited " + code + "\n" + wrLog)); });
  });
  wr.removeAllListeners("exit");
  base = `http://127.0.0.1:${port}`;
});

after(async () => {
  wr?.kill("SIGTERM");
  rmSync(ROOT + ".dev.vars", { force: true });
  await mint?.close();
});

interface Run { code: number | null; stdout: string; stderr: string }

function run(script: string, args: string[], o: { env?: Record<string, string>; onStdout?: (all: string, child: ChildProcess) => void } = {}): Promise<Run> {
  return new Promise((resolve, reject) => {
    const cmd = script.endsWith(".sh") ? "bash" : process.execPath;
    const child = spawn(cmd, [EX + script, ...args], { env: { ...process.env, ATTACKFEE_CASHU_SOURCE: "", ATTACKFEE_MINT_PROXY: mint.url, ...o.env }, stdio: ["pipe", "pipe", "pipe"] });
    let stdout = "";
    let stderr = "";
    const t = setTimeout(() => { child.kill("SIGKILL"); reject(new Error(script + " hung\n" + stdout + stderr)); }, 60_000);
    child.stdout!.on("data", (c: Buffer) => { stdout += c.toString(); o.onStdout?.(stdout, child); });
    child.stderr!.on("data", (c: Buffer) => { stderr += c.toString(); });
    child.on("exit", (code) => { clearTimeout(t); resolve({ code, stdout, stderr }); });
  });
}

async function payAtMint(invoice: string) {
  const r = await fetch(mint.url + "/test/pay", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ request: invoice }) });
  await r.text();
  assert.equal(r.status, 200);
}

/** fund.mjs against the production mint URL, proxied to the keyset mint. */
async function funded(name: string, amount: number, extra: string[] = []): Promise<string> {
  const path = join(dir, name);
  let paid = false;
  const r = await run("fund.mjs", ["--amount", String(amount), "--mint", MINT, "--out", path, ...extra], {
    onStdout: (all) => {
      const m = /^invoice: (\S+)$/m.exec(all);
      if (m && !paid) { paid = true; void payAtMint(m[1]); }
    },
  });
  assert.equal(r.code, 0, r.stderr);
  return path;
}

function wallet(path: string): { mint: string; proofs: { amount: number; secret: string; C: string }[]; unconfirmed?: unknown[] } {
  return JSON.parse(readFileSync(path, "utf8"));
}
const sum = (path: string) => wallet(path).proofs.reduce((n, p) => n + p.amount, 0);

async function lastDay(): Promise<Record<string, number>> {
  const r = await fetch(base + "/demo/stats/daily?days=1");
  assert.equal(r.status, 200);
  const j: any = await r.json();
  return j.days[j.days.length - 1];
}

function assertQuiet(r: Run, secrets: string[]) {
  const out = r.stdout + r.stderr;
  assert.doesNotMatch(out, /cashu[AB][A-Za-z0-9_-]{8}/, "no token printed");
  assert.doesNotMatch(out, /creqA/, "no payment request printed");
  for (const s of secrets) assert.ok(!out.includes(s), "a proof secret or signature was printed");
}

/** The origin the worker sees. wrangler dev rewrites the host to the route's zone, so read it from the manifest's api. */
async function siteOrigin(): Promise<string> {
  const doc: any = await (await fetch(base + "/.well-known/attackfee.json")).json();
  return new URL(doc.api).origin;
}

function assertHowToPay(p: any, origin: string) {
  assert.deepEqual(p.mints, [MINT]);
  assert.equal(p.pay_header, "X-Cashu");
  assert.equal(p.redeem, origin + "/v1/redeem");
  assert.equal(p.pass_header, "Authorization: Attackfee <pass>");
  assert.ok(Array.isArray(p.steps) && p.steps.length === STEPS_N && p.steps.every((s: unknown) => typeof s === "string" && s.length > 0 && s.length <= 200));
  assert.equal("client" in p, false, "no client link while the repo is private");
}

test("R6: an agent 402 on a write and on the pay path carries the how-to-pay object", async () => {
  const origin = await siteOrigin();
  for (const path of ["/demo/contact", "/v1/demo/agent"]) {
    const r = await fetch(base + path, { method: "POST", headers: { "attackfee-client": "agent", accept: "application/json", "content-type": "application/json", "attackfee-test": "1" }, body: "{}" });
    assert.equal(r.status, 402, path);
    const j: any = await r.json();
    assert.equal(j.error, "payment_required");
    assert.ok(Array.isArray(j.offers) && j.offers.length === 2);
    assertHowToPay(j.payment, origin);
  }
});

test("R6: the manifest's payment objects carry mints, pay_header, redeem, pass_header and steps", async () => {
  const r = await fetch(base + "/.well-known/attackfee.json");
  assert.equal(r.status, 200);
  const doc: any = await r.json();
  for (const t of doc.tools) {
    assert.deepEqual(t.payment.methods.map((m: { kind: string }) => m.kind), ["cashu", "l402"]);
    assertHowToPay(t.payment, new URL(doc.api).origin);
  }
});

test("R4 / check 6: --max-amount below the offer exits non-zero with 'offer over max-amount' and spends nothing", async () => {
  const path = await funded("cap.json", 20);
  const before = readFileSync(path, "utf8");
  const swaps = mint.swaps();
  const r = await run("pay.mjs", ["--base", base, "--test", "--max-amount", "1"], { env: { ATTACKFEE_CASHU_SOURCE: path } });
  assert.notEqual(r.code, 0);
  assert.match(r.stdout + r.stderr, /offer over max-amount/);
  assert.equal(mint.swaps(), swaps, "no swap at the mint");
  assert.equal(readFileSync(path, "utf8"), before, "wallet unchanged");
});

test("R4 mode cashu: fund 50, pay two writes of 10 with no test header, change kept 0600, real counters move", async () => {
  const path = await funded("live.json", 50);
  const secrets = wallet(path).proofs.flatMap((p) => [p.secret, p.C]);
  const d0 = await lastDay();
  for (let i = 1; i <= 2; i++) {
    const r = await run("pay.mjs", ["--base", base, "--mode", "cashu", "--max-amount", "10000"], { env: { ATTACKFEE_CASHU_SOURCE: path } });
    assert.equal(r.code, 0, r.stdout + r.stderr);
    assert.match(r.stdout, /write: 200/);
    assert.equal(statSync(path).mode & 0o777, 0o600);
    assert.equal(sum(path), 50 - 10 * i);
    assert.equal((wallet(path).unconfirmed ?? []).length, 0);
    secrets.push(...wallet(path).proofs.flatMap((p) => [p.secret, p.C]));
    assertQuiet(r, secrets);
  }
  const d1 = await lastDay();
  assert.equal(d1.paid_writes - d0.paid_writes, 2);
  assert.equal(d1.sats_settled - d0.sats_settled, 20);
  assert.equal(d1.test_paid_writes - d0.test_paid_writes, 0);
});

test("R4 --test: the test header sends the paid write to the test columns", async () => {
  const path = await funded("test.json", 10);
  const d0 = await lastDay();
  const r = await run("pay.mjs", ["--base", base, "--test"], { env: { ATTACKFEE_CASHU_SOURCE: path } });
  assert.equal(r.code, 0, r.stdout + r.stderr);
  assert.match(r.stdout, /write: 200/);
  assert.equal(sum(path), 0, "an exact amount is sent without a swap");
  const d1 = await lastDay();
  assert.equal(d1.test_paid_writes - d0.test_paid_writes, 1);
  assert.equal(d1.test_sats_settled - d0.test_sats_settled, 10);
  assert.equal(d1.paid_writes - d0.paid_writes, 0);
});

test("R4: a wallet file that holds a bare cashuB token is accepted and rewritten as a 0600 wallet", async () => {
  const t = decodeTokenV4(mint.token(16));
  const path = join(dir, "token.txt");
  writeFileSync(path, encodeTokenV4({ mint: MINT, unit: t.unit, proofs: t.proofs }) + "\n", { mode: 0o600 });
  const r = await run("pay.mjs", ["--base", base, "--test"], { env: { ATTACKFEE_CASHU_SOURCE: path } });
  assert.equal(r.code, 0, r.stdout + r.stderr);
  assert.equal(sum(path), 6);
  assert.equal(statSync(path).mode & 0o777, 0o600);
  assertQuiet(r, t.proofs.map((p) => p.secret));
});

test("R4: not enough in the wallet exits non-zero and leaves the file unchanged", async () => {
  const path = await funded("short.json", 5);
  const before = readFileSync(path, "utf8");
  const swaps = mint.swaps();
  const r = await run("pay.mjs", ["--base", base, "--test"], { env: { ATTACKFEE_CASHU_SOURCE: path } });
  assert.notEqual(r.code, 0);
  assert.match(r.stdout + r.stderr, /not enough/);
  assert.equal(readFileSync(path, "utf8"), before);
  assert.equal(mint.swaps(), swaps);
});

test("R4: a wallet file readable by others is refused before any request", async () => {
  const path = await funded("open.json", 10);
  chmodSync(path, 0o640);
  const r = await run("pay.mjs", ["--base", base, "--test"], { env: { ATTACKFEE_CASHU_SOURCE: path } });
  assert.notEqual(r.code, 0);
  assert.match(r.stdout + r.stderr, /0600/);
  assert.equal(sum(path), 10);
});

test("R4 mode invoice: prints the invoice and amount, waits for the payer, then redeems with the macaroon", async () => {
  const d0 = await lastDay();
  let paid = false;
  const r = await run("pay.mjs", ["--base", base, "--test", "--mode", "invoice"], {
    onStdout: (all, child) => {
      const m = /^invoice: (\S+)$/m.exec(all);
      if (m && !paid) {
        paid = true;
        assert.match(all, /^amount: 10 sat$/m);
        void payAtMint(m[1]).then(() => child.stdin!.write("\n"));
      }
    },
  });
  assert.equal(r.code, 0, r.stdout + r.stderr);
  assert.match(r.stdout, /write: 200/);
  assert.doesNotMatch(r.stdout + r.stderr, /macaroon|AgEL/i);
  const d1 = await lastDay();
  assert.equal(d1.test_paid_writes - d0.test_paid_writes, 1);
});

test("R4 pay.sh / check 6: --max-amount below the offer exits non-zero with 'offer over max-amount'", async () => {
  const r = await run("pay.sh", ["--base", base, "--test", "--max-amount", "1"]);
  assert.notEqual(r.code, 0);
  assert.match(r.stdout + r.stderr, /offer over max-amount/);
  assert.doesNotMatch(r.stdout, /^invoice: /m, "no invoice shown for an offer over the cap");
});

test("R4 pay.sh invoice mode: prints amount and invoice, waits for the payer, then the write is 200", async () => {
  const d0 = await lastDay();
  let paid = false;
  const r = await run("pay.sh", ["--base", base, "--test"], {
    onStdout: (all, child) => {
      const m = /^invoice: (\S+)$/m.exec(all);
      if (m && !paid) {
        paid = true;
        assert.match(all, /^amount: 10 sat$/m);
        void payAtMint(m[1]).then(() => child.stdin!.write("\n"));
      }
    },
  });
  assert.equal(r.code, 0, r.stdout + r.stderr);
  assert.match(r.stdout, /write: 200/);
  assert.doesNotMatch(r.stdout + r.stderr, /macaroon|Attackfee [A-Za-z0-9]/);
  const d1 = await lastDay();
  assert.equal(d1.test_paid_writes - d0.test_paid_writes, 1);
});

test("R4 mode cashu: when held proofs add up to the offer exactly, pay.mjs sends just those and the client makes no swap", async () => {
  const path = await funded("split.json", 50, ["--split", "10"]);
  const before = wallet(path).proofs.map((p) => p.secret);
  const swaps = mint.swaps();
  const r = await run("pay.mjs", ["--base", base, "--test"], { env: { ATTACKFEE_CASHU_SOURCE: path } });
  assert.equal(r.code, 0, r.stdout + r.stderr);
  assert.match(r.stdout, /write: 200/);
  assert.equal(mint.swaps() - swaps, 1, "only the site's own swap; the client sent exact proofs");
  const left = wallet(path).proofs;
  assert.equal(left.reduce((n, p) => n + p.amount, 0), 40);
  assert.ok(left.every((p) => before.includes(p.secret)), "the rest are the original proofs, untouched");
  assertQuiet(r, before);
});

/** Proofs the loopback mint just signed, as the wallet file stores them. */
function issued(amount: number) {
  return decodeTokenV4(mint.token(amount)).proofs.map((p) => ({ amount: p.amount, id: toHex(p.id), secret: p.secret, C: toHex(p.C) }));
}

/** A 0600 wallet whose proofs are exactly `amounts` (one proof each, when the amount is a denomination). */
function writeHeld(name: string, amounts: number[]): string {
  const proofs = amounts.flatMap(issued);
  const path = join(dir, name);
  writeFileSync(path, JSON.stringify({ mint: MINT, unit: "sat", proofs }, null, 1) + "\n", { mode: 0o600 });
  return path;
}

function secretOf(path: string, amount: number): string {
  const found = wallet(path).proofs.find((p) => p.amount === amount);
  assert.ok(found, "missing a proof of the expected amount");
  return found.secret;
}

function amountsOf(path: string): number[] {
  return wallet(path).proofs.map((p) => p.amount).sort((a, b) => a - b);
}

function absent(path: string): boolean {
  try { statSync(path); return false; } catch { return true; }
}

async function untilSwapped(before: number): Promise<void> {
  const start = Date.now();
  while (mint.swaps() === before) {
    if (Date.now() - start > 10_000) throw new Error("the swap was not posted");
    await new Promise((r) => setTimeout(r, 10));
  }
}

async function untilFile(path: string): Promise<void> {
  const start = Date.now();
  while (absent(path)) {
    if (Date.now() - start > 10_000) throw new Error("the pending file was not written");
    await new Promise((r) => setTimeout(r, 10));
  }
}

/** Mode bits only. A looser create, or a missing chmod that leaves one, fails this. */
function assertMode(path: string, label: string) {
  assert.equal(statSync(path).mode & 0o777, 0o600, label);
}

interface HeldFile {
  proofs: { amount: number; secret: string }[];
  unconfirmed: { proofs: { amount: number; secret: string }[] }[];
}

function held(path: string): HeldFile {
  const w = JSON.parse(readFileSync(path, "utf8")) as { proofs?: HeldFile["proofs"]; unconfirmed?: { proofs?: HeldFile["proofs"] }[] };
  return {
    proofs: w.proofs ?? [],
    unconfirmed: (w.unconfirmed ?? []).map((row) => ({ proofs: row.proofs ?? [] })),
  };
}

/** Proofs still in the file, including ones parked until the site confirms them. */
function accounted(path: string): number {
  const w = held(path);
  const parked = w.unconfirmed.reduce((n, row) => n + row.proofs.reduce((m, p) => m + p.amount, 0), 0);
  return w.proofs.reduce((n, p) => n + p.amount, 0) + parked;
}

async function proofStates(secrets: string[]): Promise<string[]> {
  const r = await fetch(mint.url + "/v1/checkstate", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ Ys: secrets.map((s) => secretY(s)) }),
  });
  const j = await r.json() as { states?: { state?: string }[] };
  assert.equal(r.status, 200);
  return (j.states ?? []).map((row) => row.state ?? "");
}

/** Loopback forwarder so a test can count the client's mint calls apart from the site's. */
async function countMint(target: string): Promise<{ url: string; swap: () => number; check: () => number; close: () => Promise<void> }> {
  let swap = 0;
  let check = 0;
  const server = createServer(async (req, res) => {
    const path = new URL(req.url ?? "/", "http://127.0.0.1").pathname;
    if (req.method === "POST" && path === "/v1/swap") swap++;
    if (req.method === "POST" && path === "/v1/checkstate") check++;
    const chunks: Buffer[] = [];
    for await (const chunk of req) chunks.push(chunk as Buffer);
    const body = Buffer.concat(chunks);
    const sent = await fetch(target + (req.url ?? "/"), {
      method: req.method,
      headers: req.headers["content-type"] ? { "content-type": String(req.headers["content-type"]) } : undefined,
      body: req.method === "GET" || req.method === "HEAD" ? undefined : body,
    });
    const buf = Buffer.from(await sent.arrayBuffer());
    res.writeHead(sent.status, { "content-type": sent.headers.get("content-type") ?? "application/json", "content-length": buf.length });
    res.end(buf);
  });
  const port = await freePort();
  await new Promise<void>((resolve) => server.listen(port, "127.0.0.1", () => resolve()));
  return {
    url: `http://127.0.0.1:${port}`,
    swap: () => swap,
    check: () => check,
    close: () => new Promise((ok) => { server.closeAllConnections?.(); server.close(() => ok()); }),
  };
}

function cashuOffer(amount: number, mintUrl: string) {
  return {
    kind: "cashu" as const,
    id: "cover",
    credential: "cover",
    amount,
    amount_msat: amount * 1000,
    unit: "sat",
    mint: mintUrl,
    exp: Math.floor(Date.now() / 1000) + 120,
    request: encodePaymentRequest({ a: amount, u: "sat", m: [mintUrl] }),
  };
}

test("mode cashu: a covering subset is swapped and the larger proofs stay in the file", async () => {
  const path = writeHeld("cover.json", [8, 32, 64]);
  const keep8 = secretOf(path, 8);
  const keep64 = secretOf(path, 64);
  const spent32 = secretOf(path, 32);
  const swaps = mint.swaps();
  const r = await run("pay.mjs", ["--base", base, "--test"], { env: { ATTACKFEE_CASHU_SOURCE: path } });
  assert.equal(r.code, 0, r.stdout + r.stderr);
  assert.match(r.stdout, /write: 200/);
  assert.equal(sum(path), 104 - 10, "start minus the offer; the mint fee on this keyset is zero");
  assert.deepEqual(amountsOf(path), [2, 4, 8, 16, 64]);
  const after = wallet(path).proofs;
  assert.equal(after.some((p) => p.secret === keep8), true, "the 8 was not needed");
  assert.equal(after.some((p) => p.secret === keep64), true, "the 64 was not needed");
  assert.equal(after.some((p) => p.secret === spent32), false, "the 32 was the swap input");
  assert.equal(mint.swaps() - swaps, 2, "one client swap of the subset, then the site's swap");
  assert.equal(statSync(path).mode & 0o777, 0o600);
  assert.equal(absent(path + ".swap-pending"), true);
  assertQuiet(r, [keep8, keep64, spent32, ...after.flatMap((p) => [p.secret, p.C])]);
});

test("mode cashu: a swap the mint accepted and then dropped is restored and the larger proof stays", async () => {
  const path = writeHeld("drop.json", [32, 64]);
  const keep64 = secretOf(path, 64);
  const swaps = mint.swaps();
  mint.setFault("/v1/swap", "drop-after");
  try {
    const pending = run("pay.mjs", ["--base", base, "--test"], { env: { ATTACKFEE_CASHU_SOURCE: path } });
    await untilSwapped(swaps);
    mint.setFault("/v1/swap", null);
    const r = await pending;
    assert.equal(r.code, 0, r.stdout + r.stderr);
    assert.match(r.stdout, /write: 200/);
    assert.equal(sum(path), 96 - 10);
    assert.equal(wallet(path).proofs.some((p) => p.secret === keep64), true);
    assert.equal(mint.swaps() - swaps, 2, "the dropped swap is not posted again");
    assert.equal(absent(path + ".swap-pending"), true);
    assertQuiet(r, [keep64, ...wallet(path).proofs.flatMap((p) => [p.secret, p.C])]);
  } finally {
    mint.setFault(null, null);
  }
});

test("mode cashu: a swap the mint accepted and answered 500 is restored from the saved outputs", async () => {
  const path = writeHeld("http500.json", [32, 64]);
  const keep64 = secretOf(path, 64);
  const swaps = mint.swaps();
  mint.setFault("/v1/swap", "http-500-json");
  try {
    const pending = run("pay.mjs", ["--base", base, "--test"], { env: { ATTACKFEE_CASHU_SOURCE: path } });
    await untilSwapped(swaps);
    mint.setFault("/v1/swap", null);
    const r = await pending;
    assert.equal(r.code, 0, r.stdout + r.stderr);
    assert.match(r.stdout, /write: 200/);
    assert.equal(sum(path), 96 - 10);
    assert.equal(wallet(path).proofs.some((p) => p.secret === keep64), true);
    assert.equal(mint.swaps() - swaps, 2, "a 5xx does not post the same inputs again");
    assert.equal(absent(path + ".swap-pending"), true);
    assertQuiet(r, [keep64]);
  } finally {
    mint.setFault(null, null);
  }
});

test("mode cashu: a dropped swap whose restore does not answer leaves a 0600 pending file a later run can finish", async () => {
  const path = writeHeld("resume.json", [32, 64]);
  const keep64 = secretOf(path, 64);
  const swaps = mint.swaps();
  mint.setFault("/v1/swap", "drop-after");
  mint.setFault("/v1/restore", "network");
  try {
    const pendingPath = path + ".swap-pending";
    const pending = run("pay.mjs", ["--base", base, "--test"], { env: { ATTACKFEE_CASHU_SOURCE: path } });
    await untilFile(pendingPath);
    assertMode(pendingPath, "pending file");
    assertMode(path, "wallet file");
    await untilSwapped(swaps);
    mint.setFault("/v1/swap", null);
    const first = await pending;
    assert.notEqual(first.code, 0);
    assert.match(first.stdout + first.stderr, /swap pending/);
    assert.equal(sum(path), 96, "the file still holds the inputs");
    assert.equal(amountsOf(path).join(","), "32,64");
    assertMode(pendingPath, "pending file");
    assertMode(path, "wallet file");
    const saved = JSON.parse(readFileSync(pendingPath, "utf8"));
    assert.deepEqual((saved.inputs ?? []).map((p: { amount: number }) => p.amount), [32]);
    assert.equal(Array.isArray(saved.outputs) && saved.outputs.length > 0, true);
    const hidden = [
      keep64,
      ...(saved.inputs ?? []).flatMap((p: { secret?: string; C?: string }) => [p.secret, p.C]),
      ...(saved.outputs ?? []).flatMap((p: { secret?: string; r?: string; B_?: string }) => [p.secret, p.r, p.B_]),
    ].filter((s): s is string => typeof s === "string");
    assertQuiet(first, hidden);
    mint.setFault(null, null);
    const second = await run("pay.mjs", ["--base", base, "--test"], { env: { ATTACKFEE_CASHU_SOURCE: path } });
    assert.equal(second.code, 0, second.stdout + second.stderr);
    assert.match(second.stdout, /write: 200/);
    assert.equal(sum(path), 96 - 10);
    assert.equal(wallet(path).proofs.some((p) => p.secret === keep64), true);
    assert.equal(absent(pendingPath), true);
    assertMode(path, "wallet file");
    assertQuiet(second, hidden);
  } finally {
    mint.setFault(null, null);
  }
});

async function signedThenRefused(fault: string, name: string) {
  const path = writeHeld(name, [32, 64]);
  const keep64 = secretOf(path, 64);
  const spent32 = secretOf(path, 32);
  const pendingPath = path + ".swap-pending";
  const swaps = mint.swaps();
  mint.setFault("/v1/swap", fault);
  try {
    const running = run("pay.mjs", ["--base", base, "--test"], { env: { ATTACKFEE_CASHU_SOURCE: path } });
    await untilFile(pendingPath);
    assertMode(pendingPath, "pending file");
    assertMode(path, "wallet file");
    await untilSwapped(swaps);
    mint.setFault("/v1/swap", null);
    const first = await running;
    assert.equal(first.code, 0, first.stdout + first.stderr);
    assert.match(first.stdout, /write: 200/);
    assert.equal(sum(path) + 10, 96, "pay plus what remains is the start total");
    assert.equal(wallet(path).proofs.some((p) => p.secret === keep64), true);
    assert.equal(wallet(path).proofs.some((p) => p.secret === spent32), false, "the spent input left the file only with its outputs");
    assert.equal(mint.swaps() - swaps, 2, "one client swap, then the site; the spent input was not posted again");
    assert.equal(absent(pendingPath), true);
    assertMode(path, "wallet file");
    const mid = mint.swaps();
    const second = await run("pay.mjs", ["--base", base, "--test"], { env: { ATTACKFEE_CASHU_SOURCE: path } });
    assert.equal(second.code, 0, second.stdout + second.stderr);
    assert.equal(sum(path) + 20, 96);
    assert.equal(wallet(path).proofs.some((p) => p.secret === spent32), false);
    assert.equal(wallet(path).proofs.some((p) => p.secret === keep64), true, "the later pay did not need the large proof");
    assert.equal(mint.swaps() - mid, 2, "the retry posts a different proof, not the spent input");
    assertMode(path, "wallet file");
    assertQuiet(first, [keep64, spent32]);
    assertQuiet(second, [keep64, spent32]);
  } finally {
    mint.setFault(null, null);
  }
}

test("mode cashu: a swap the mint signs and then answers 400 is restored, and a retry does not post that input", async () => {
  await signedThenRefused("sign-then-400", "sign-then-400.json");
});

test("mode cashu: a swap the mint signs and then answers plain 400 text is restored, and a retry does not post that input", async () => {
  await signedThenRefused("http-400-text", "http-400-text.json");
});

test("mode cashu: a 400 before the mint signs leaves every input unspent, removes the pending file, and does not post again", async () => {
  const path = writeHeld("refuse-400.json", [32, 64]);
  const beforeText = readFileSync(path, "utf8");
  const inputs = [secretOf(path, 32), secretOf(path, 64)];
  const pendingPath = path + ".swap-pending";
  const swaps = mint.swaps();
  const proxy = await countMint(mint.url);
  mint.setFault("/v1/swap", "refuse");
  try {
    const r = await run("pay.mjs", ["--base", base, "--test"], { env: { ATTACKFEE_CASHU_SOURCE: path, ATTACKFEE_MINT_PROXY: proxy.url } });
    assert.notEqual(r.code, 0);
    assert.match(r.stdout + r.stderr, /mint refused/);
    assert.equal(readFileSync(path, "utf8"), beforeText, "the file still holds every input");
    assert.equal(absent(pendingPath), true, "the pending file is removed once every input is unspent");
    assert.equal(proxy.swap(), 1, "the inputs are not posted again");
    assert.ok(proxy.check() >= 1, "checkstate ran for the refused swap");
    assert.equal(mint.swaps(), swaps, "the mint did not sign");
    assert.deepEqual(await proofStates(inputs), ["UNSPENT", "UNSPENT"]);
    assertMode(path, "wallet file");
    assertQuiet(r, inputs);
  } finally {
    mint.setFault(null, null);
    await proxy.close();
  }
});

test("mode cashu: a later run resumes a swap the mint signed and then answered 400", async () => {
  const path = writeHeld("sign-400-later.json", [32, 64]);
  const keep64 = secretOf(path, 64);
  const spent32 = secretOf(path, 32);
  const pendingPath = path + ".swap-pending";
  const swaps = mint.swaps();
  mint.setFault("/v1/swap", "sign-then-400");
  mint.setFault("/v1/restore", "network");
  try {
    const running = run("pay.mjs", ["--base", base, "--test"], { env: { ATTACKFEE_CASHU_SOURCE: path } });
    await untilFile(pendingPath);
    assertMode(pendingPath, "pending file");
    await untilSwapped(swaps);
    mint.setFault("/v1/swap", null);
    const first = await running;
    assert.notEqual(first.code, 0);
    assert.match(first.stdout + first.stderr, /swap pending/);
    assert.equal(mint.swaps() - swaps, 1, "the signed swap is not posted again in that run");
    assert.equal(sum(path), 96, "the file still holds the inputs");
    assert.equal(secretOf(path, 32), spent32);
    assert.equal(secretOf(path, 64), keep64);
    assert.equal(absent(pendingPath), false);
    assertMode(pendingPath, "pending file");
    assertMode(path, "wallet file");
    const saved = JSON.parse(readFileSync(pendingPath, "utf8")) as { inputs?: { amount: number }[]; outputs?: unknown[] };
    assert.deepEqual((saved.inputs ?? []).map((p) => p.amount), [32]);
    assert.equal(Array.isArray(saved.outputs) && saved.outputs.length > 0, true);
    mint.setFault(null, null);
    const mid = mint.swaps();
    const second = await run("pay.mjs", ["--base", base, "--test"], { env: { ATTACKFEE_CASHU_SOURCE: path } });
    assert.equal(second.code, 0, second.stdout + second.stderr);
    assert.match(second.stdout, /write: 200/);
    assert.equal(sum(path), 96 - 10);
    assert.equal(wallet(path).proofs.some((p) => p.secret === keep64), true);
    assert.equal(wallet(path).proofs.some((p) => p.secret === spent32), false, "the spent input is not back in the file");
    assert.equal(absent(pendingPath), true);
    assert.equal(mint.swaps() - mid, 1, "the later run restores the signed outputs and does not post the spent input");
    assertMode(path, "wallet file");
    assertQuiet(first, [keep64, spent32]);
    assertQuiet(second, [keep64, spent32, ...wallet(path).proofs.flatMap((p) => [p.secret, p.C])]);
  } finally {
    mint.setFault(null, null);
  }
});

test("mode cashu: a stop after the outputs are saved and before the pending file is removed keeps every proof", async () => {
  const path = writeHeld("stop-after-save.json", [32, 64]);
  const keep64 = secretOf(path, 64);
  const spent32 = secretOf(path, 32);
  const pendingPath = path + ".swap-pending";
  const swaps = mint.swaps();
  const first = await run("pay.mjs", ["--base", base, "--test"], { env: { ATTACKFEE_CASHU_SOURCE: path, ATTACKFEE_STOP_AFTER: "wallet" } });
  assert.notEqual(first.code, 0);
  assert.match(first.stdout + first.stderr, /stopped after the swap outputs were saved/);
  assert.doesNotMatch(first.stdout, /write: 200/, "redeem has not run");
  assert.equal(absent(pendingPath), false, "the pending file is still beside the saved outputs");
  const midFile = held(path);
  assert.equal(midFile.proofs.some((p) => p.secret === spent32), false, "the spent input left the file with its outputs");
  assert.equal(midFile.proofs.some((p) => p.secret === keep64), true);
  const parked = midFile.unconfirmed.flatMap((row) => row.proofs.map((p) => p.secret));
  assert.ok(parked.length > 0, "the payment outputs were saved");
  assert.equal(accounted(path), 96, "nothing was lost at the stop");
  assert.equal(mint.swaps() - swaps, 1);
  assertMode(pendingPath, "pending file");
  assertMode(path, "wallet file");
  assertQuiet(first, [keep64, spent32, ...parked]);
  const posted = mint.swaps();
  const second = await run("pay.mjs", ["--base", base, "--test"], { env: { ATTACKFEE_CASHU_SOURCE: path } });
  assert.equal(second.code, 0, second.stdout + second.stderr);
  assert.match(second.stdout, /write: 200/);
  const after = held(path);
  assert.equal(after.proofs.some((p) => p.secret === keep64), true, "the proof that was not swapped is still there");
  assert.equal(after.proofs.some((p) => p.secret === spent32), false);
  const stillParked = after.unconfirmed.flatMap((row) => row.proofs.map((p) => p.secret));
  for (const secret of parked) assert.equal(stillParked.includes(secret), true, "the saved payment outputs stay parked");
  assert.equal(after.proofs.some((p) => parked.includes(p.secret)), false, "parked outputs are not spendable again");
  assert.deepEqual(await proofStates(parked), parked.map(() => "UNSPENT"));
  assert.equal(accounted(path), 96 - 10, "one payment left; the stopped outputs are still held");
  assert.equal(absent(pendingPath), true);
  assert.equal(mint.swaps() - posted, 2, "a new covering swap and the site; the spent input is not posted again");
  assertMode(path, "wallet file");
  assertQuiet(second, [keep64, spent32, ...parked, ...after.proofs.flatMap((p) => [p.secret])]);
});

test("mode cashu: a stop after the pending file is removed and before redeem finishes is redeemed on the next run", async () => {
  const path = writeHeld("stop-after-pending.json", [32, 64]);
  const keep64 = secretOf(path, 64);
  const spent32 = secretOf(path, 32);
  const pendingPath = path + ".swap-pending";
  const swaps = mint.swaps();
  const first = await run("pay.mjs", ["--base", base, "--test"], { env: { ATTACKFEE_CASHU_SOURCE: path, ATTACKFEE_STOP_AFTER: "wallet" } });
  assert.notEqual(first.code, 0);
  assert.match(first.stdout + first.stderr, /stopped after the swap outputs were saved/);
  assert.doesNotMatch(first.stdout, /write: 200/, "redeem has not run");
  assert.equal(absent(pendingPath), false, "the stop is still before the pending file is removed");
  // The next line in pay.mjs removes that file, and redeem has not run. That is the stop this test covers.
  unlinkSync(pendingPath);
  assert.equal(absent(pendingPath), true);
  const midFile = held(path);
  assert.equal(midFile.proofs.some((p) => p.secret === spent32), false, "the spent input left the file with its outputs");
  assert.equal(midFile.proofs.some((p) => p.secret === keep64), true);
  const parked = midFile.unconfirmed.flatMap((row) => row.proofs.map((p) => p.secret));
  assert.ok(parked.length > 0, "the payment outputs were saved");
  const raw = JSON.parse(readFileSync(path, "utf8")) as { unconfirmed?: { offer_id?: unknown; credential?: unknown }[] };
  const saved = (raw.unconfirmed ?? []).find((row) => typeof row.offer_id === "string");
  assert.equal(accounted(path), 96, "nothing was lost at the stop");
  assert.equal(mint.swaps() - swaps, 1, "the client swap ran; redeem did not");
  assert.deepEqual(await proofStates(parked), parked.map(() => "UNSPENT"));
  assertMode(path, "wallet file");
  assertQuiet(first, [keep64, spent32, ...parked]);
  const posted = mint.swaps();
  const second = await run("pay.mjs", ["--base", base, "--test"], { env: { ATTACKFEE_CASHU_SOURCE: path } });
  assert.equal(second.code, 0, second.stdout + second.stderr);
  assert.match(second.stdout, /redeemed:/);
  assert.match(second.stdout, /write: 200/);
  const after = held(path);
  assert.equal(after.unconfirmed.length, 0, "the parked outputs were redeemed");
  assert.equal(after.proofs.some((p) => p.secret === keep64), true, "the proof that was not swapped is still there");
  assert.equal(after.proofs.some((p) => p.secret === spent32), false);
  assert.equal(after.proofs.some((p) => parked.includes(p.secret)), false, "redeemed outputs are not spendable again");
  assert.deepEqual(await proofStates(parked), parked.map(() => "SPENT"), "the site took the parked outputs");
  assert.equal(after.proofs.reduce((n, p) => n + p.amount, 0), 96 - 10, "one payment; the stopped outputs were redeemed, not left parked beside a second one");
  assert.equal(absent(pendingPath), true);
  assert.equal(mint.swaps() - posted, 1, "the site redeems the parked outputs; the client does not swap again");
  assert.equal(typeof saved?.credential, "string", "the offer credential was stored with the parked outputs");
  assert.equal(typeof saved?.offer_id, "string");
  assertMode(path, "wallet file");
  assertQuiet(second, [keep64, spent32, ...parked, ...after.proofs.flatMap((p) => [p.secret])]);
});

test("cashuPayer sends an exact subset and does not swap the proof that was not needed", async () => {
  const small = issued(10);
  const extra = issued(64);
  const swaps = mint.swaps();
  let change = "";
  const payer = cashuPayer({ proofs: [...small, ...extra], mint: mint.url }, { onChange: (t) => { change = t; } });
  const token = await payer(cashuOffer(10, mint.url));
  assert.equal(mint.swaps(), swaps, "an exact subset is sent with no client swap");
  assert.equal(decodeTokenV4(token).proofs.reduce((n, p) => n + p.amount, 0), 10);
  assert.equal(decodeTokenV4(change).proofs.some((p) => p.secret === extra[0].secret), true);
  assert.equal(decodeTokenV4(change).proofs.reduce((n, p) => n + p.amount, 0), 64);
});

test("cashuPayer restores a swap whose response is aborted after the mint has accepted it", async () => {
  const parts = [8, 32, 64].flatMap((amount) => issued(amount));
  const swaps = mint.swaps();
  let posts = 0;
  let inputAmounts: number[] = [];
  let savedBeforePost = false;
  let savedAmounts: number[] = [];
  let change = "";
  const payer = cashuPayer({ proofs: parts, mint: mint.url }, {
    onChange: (t) => { change = t; },
    beforeSwap: (pending) => {
      savedBeforePost = true;
      savedAmounts = pending.inputs.map((p) => p.amount);
    },
    fetch: async (input, init) => {
      const url = String(input);
      if (url.endsWith("/v1/swap")) {
        posts++;
        if (!savedBeforePost) throw new Error("blinded outputs were not saved before the swap");
        const body = JSON.parse(String(init?.body));
        inputAmounts = (body.inputs ?? []).map((p: { amount: number }) => p.amount);
        const sent = await fetch(url, { method: "POST", headers: init?.headers, body: init?.body });
        await sent.arrayBuffer();
        const signal = init?.signal;
        await new Promise((_resolve, reject) => {
          const timer = setTimeout(() => reject(new Error("the mint call was not aborted")), 5_000);
          const onAbort = () => { clearTimeout(timer); reject(new DOMException("The operation was aborted", "AbortError")); };
          if (!signal) { clearTimeout(timer); reject(new Error("no abort signal")); return; }
          signal.addEventListener("abort", onAbort, { once: true });
          if (signal.aborted) onAbort();
        });
      }
      return fetch(input, init);
    },
  });
  const token = await payer(cashuOffer(10, mint.url));
  assert.equal(posts, 1, "the inputs are not posted again while the first swap is unresolved");
  assert.equal(mint.swaps() - swaps, 1);
  assert.deepEqual(inputAmounts, [32]);
  assert.deepEqual(savedAmounts, [32]);
  assert.equal(decodeTokenV4(token).proofs.reduce((n, p) => n + p.amount, 0), 10);
  const back = decodeTokenV4(change).proofs;
  assert.equal(back.reduce((n, p) => n + p.amount, 0), 8 + 64 + 22);
  assert.equal(back.some((p) => p.secret === parts.find((p) => p.amount === 64)?.secret), true);
  assert.equal(back.some((p) => p.secret === parts.find((p) => p.amount === 8)?.secret), true);
});
