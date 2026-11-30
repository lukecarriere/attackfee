// Pay an Attackfee creqA from a cashuA or cashuB token, or from proofs you already hold.
// An exact amount is sent as it arrived. A subset that adds up to the amount is sent the same
// way. Otherwise only a covering subset is swapped, and the proofs that were not needed come
// back through onChange with the change. beforeSwap runs after the blinded outputs exist and
// before POST /v1/swap. Any response that does not carry the signatures is restored, including a
// 4xx, because the mint may already have signed. The inputs are not posted again unless restore
// is empty and every input is unspent.
import { hasBoundPrice } from "./offer-price.ts";
import { AgentError, type AgentOffer } from "./index.ts";
import { CASHU_UNIT, decodePaymentRequest, decodeToken, encodeTokenV4, type CashuProof } from "../../settlement-ln/src/cashu.ts";
import { blindMessage, deriveKeysetIdV2, inputFee, resolveKeysetId, secretY, shortKeysetId, splitAmount, unblind } from "../../settlement-ln/src/cashu-crypto.ts";
import { type MintGuard, mintFetch, mintKey } from "../../settlement-ln/src/cashu-net.ts";
import { fromHex, randomBytes, toHex } from "../../protocol/src/bytes.ts";

export interface CashuPaySource {
  /** A cashuA or cashuB string. */
  token?: string;
  /** Proofs already held. `id` is the full or short keyset id, hex. `mint` is required with this form. */
  proofs?: { amount: number; secret: string; id: string; C: string }[];
  mint?: string;
}

/** Blinded outputs saved before POST /v1/swap, so a lost response can be restored. `r` is hex. */
export interface SavedSwap {
  mint: string;
  inputs: { amount: number; secret: string; id: string; C: string }[];
  outputs: { amount: number; secret: string; r: string; B_: string; id: string }[];
  /** How many leading outputs are the payment. The rest are change. */
  payCount: number;
}

export interface CashuPayerOptions {
  fetch?: typeof fetch;
  /** DNS for the mint host. Default resolves it. A test that proxies the mint passes a stub. */
  lookup?: (host: string) => Promise<string[]>;
  /** Called with a cashuB string for everything that was not spent, when the source was larger than the request. */
  onChange?: (token: string) => void;
  /** Secrets that will leave the caller's set. Called once the subset is chosen, before a swap is posted. */
  onSpend?: (secrets: string[]) => void;
  /** Persist the blinded outputs before POST /v1/swap. The mint is not called if this throws. */
  beforeSwap?: (pending: SavedSwap) => Promise<void> | void;
}

interface Held {
  mint: string;
  amount: number;
  secret: string;
  id: Uint8Array;
  C: Uint8Array;
}

interface Resolved extends Held {
  full: string;
}

interface KeysetRow {
  id: string;
  unit: string;
  active: boolean;
  input_fee_ppk: number;
  final_expiry: number | null;
}

type Sig = { amount: number; C_: string };
type RestoreSigs = Sig[] | "empty" | "unknown";

/** Past this many proofs, smallest-first is used. It still leaves a large proof out when the small ones cover. */
const MAX_SELECT = 20;

export function cashuPayer(source: CashuPaySource, opts: CashuPayerOptions = {}) {
  const guard: MintGuard = { loopbackHttp: true, fetch: opts.fetch, lookup: opts.lookup };
  return async (offer: AgentOffer): Promise<string> => {
    if (!hasBoundPrice(offer)) throw new AgentError("pay", "invalid or inconsistent price");
    if (offer.kind !== "cashu") throw new AgentError("pay", "not a cashu offer");
    let req: ReturnType<typeof decodePaymentRequest>;
    try { req = decodePaymentRequest(offer.request); } catch { throw new AgentError("pay", "payment request"); }
    if (req.u !== CASHU_UNIT || !Number.isSafeInteger(req.a) || req.a <= 0) throw new AgentError("pay", "payment request");
    if (offer.amount !== req.a) throw new AgentError("pay", "payment request");
    const held = load(source);
    const mint = held.mint;
    let allowed = false;
    for (const m of req.m) {
      try { if (mintKey(m) === mint) allowed = true; } catch { /* skip a bad entry in the request */ }
    }
    if (!allowed) throw new AgentError("pay", "mint is not in the payment request");
    const sum = held.proofs.reduce((n, p) => n + p.amount, 0);
    if (sum < req.a) throw new AgentError("pay", "not enough");
    if (sum === req.a && typeof source.token === "string") {
      opts.onSpend?.(held.proofs.map((p) => p.secret));
      return source.token;
    }
    if (sum === req.a) {
      opts.onSpend?.(held.proofs.map((p) => p.secret));
      return encode(mint, held.proofs);
    }
    const exact = exactSubset(held.proofs, req.a);
    if (exact) {
      opts.onSpend?.(exact.map((p) => p.secret));
      const unused = held.proofs.filter((p) => !exact.some((e) => e.secret === p.secret));
      if (unused.length > 0 && opts.onChange) opts.onChange(encode(mint, unused));
      return encode(mint, exact);
    }
    const list = await keysets(mint, req.m, guard);
    const known = list.map((k) => k.id);
    const inputs = held.proofs.map((p) => {
      try { return { ...p, full: resolveKeysetId(p.id, known) }; } catch { throw new AgentError("pay", "keyset id"); }
    });
    const byId = new Map(list.map((k) => [k.id, k]));
    const active = list.find((k) => k.active && k.unit === CASHU_UNIT);
    if (!active) throw new AgentError("pay", "mint has no active keyset");
    const keys = await loadKeys(mint, active.id, req.m, guard);
    if (deriveKeysetIdV2(keys, active.unit, active.input_fee_ppk, active.final_expiry) !== active.id) throw new AgentError("pay", "keyset id");
    const chosen = selectCover(inputs, req.a, byId);
    if (!chosen) throw new AgentError("pay", "not enough");
    const unused = inputs.filter((p) => !chosen.some((c) => c.secret === p.secret));
    opts.onSpend?.(chosen.map((p) => p.secret));
    const fee = inputFee(chosen.map((p) => feePpk(p.full, byId)));
    const spend = chosen.reduce((n, p) => n + p.amount, 0) - fee;
    if (spend < req.a) throw new AgentError("pay", "not enough");
    const denoms = Object.keys(keys).map(Number);
    const payAmounts = splitAmount(req.a, denoms);
    const changeAmounts = spend === req.a ? [] : splitAmount(spend - req.a, denoms);
    if (!payAmounts || (spend !== req.a && !changeAmounts)) throw new AgentError("pay", "amount");
    const blinded = [...payAmounts, ...(changeAmounts ?? [])].map((amount) => ({ amount, ...blindMessage(toHex(randomBytes(32))) }));
    const saved: SavedSwap = {
      mint,
      inputs: chosen.map((p) => ({ amount: p.amount, secret: p.secret, id: p.full, C: toHex(p.C) })),
      outputs: blinded.map((b) => ({ amount: b.amount, secret: b.secret, r: b.r.toString(16).padStart(64, "0"), B_: b.B_, id: active.id })),
      payCount: payAmounts.length,
    };
    // The file has to exist before the mint sees the inputs. A lost response is restored from it.
    if (opts.beforeSwap) await opts.beforeSwap(saved);
    const body = {
      inputs: saved.inputs,
      outputs: saved.outputs.map((o) => ({ amount: o.amount, id: o.id, B_: o.B_ })),
    };
    let response: { status: number; text: string } | null = null;
    try {
      response = await mintFetch(mint, "/v1/swap", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }, guard, req.m);
    } catch {
      // The mint may already have signed. Do not post these inputs again.
      response = null;
    }
    // A 400 can be returned after the inputs are spent and the outputs are signed. The status
    // and a NUT code do not say the inputs are unspent; only an empty restore plus checkstate does.
    let signatures = response !== null && response.status === 200 ? signaturesOf(response.text, saved.outputs) : null;
    if (!signatures) {
      const restored = await restoreSignatures(mint, saved.outputs, guard, req.m);
      if (Array.isArray(restored)) signatures = restored;
      else if (restored === "empty" && await inputStates(mint, saved.inputs, guard, req.m) === "unspent") throw new AgentError("pay", "mint refused", response?.status);
      else throw new AgentError("pay", "swap pending");
    }
    return deliver(mint, saved, signatures, keys, unused, opts);
  };
}

/**
 * Restore a swap that was saved before POST /v1/swap. `empty` means the mint has no signatures
 * and every input is unspent, so the caller may drop the saved outputs. `unknown` means the
 * outputs have to stay saved. A hit returns the payment and the change, both cashuB.
 */
export async function restoreSavedSwap(saved: SavedSwap, opts: CashuPayerOptions = {}): Promise<{ pay: string; change: string | null } | "empty" | "unknown"> {
  const parsed = parseSaved(saved);
  if (!parsed) return "unknown";
  const guard: MintGuard = { loopbackHttp: true, fetch: opts.fetch, lookup: opts.lookup };
  let mint: string;
  try { mint = mintKey(parsed.mint); } catch { return "unknown"; }
  const allow = [mint];
  let keys: Record<string, string>;
  try {
    const list = await keysets(mint, allow, guard);
    const id = parsed.outputs[0].id;
    const row = list.find((k) => k.id === id);
    if (!row) return "unknown";
    keys = await loadKeys(mint, id, allow, guard);
    if (deriveKeysetIdV2(keys, row.unit, row.input_fee_ppk, row.final_expiry) !== id) return "unknown";
  } catch {
    return "unknown";
  }
  const sigs = await restoreSignatures(mint, parsed.outputs, guard, allow);
  if (sigs === "unknown") return "unknown";
  if (sigs === "empty") return await inputStates(mint, parsed.inputs, guard, allow) === "unspent" ? "empty" : "unknown";
  try {
    const proofs = unblindOutputs(parsed.outputs, sigs, keys, mint);
    const pay = proofs.slice(0, parsed.payCount);
    const change = proofs.slice(parsed.payCount);
    if (pay.length === 0) return "unknown";
    return { pay: encode(mint, pay), change: change.length > 0 ? encode(mint, change) : null };
  } catch {
    return "unknown";
  }
}

function deliver(mint: string, saved: SavedSwap, signatures: Sig[], keys: Record<string, string>, unused: Held[], opts: CashuPayerOptions): string {
  const proofs = unblindOutputs(saved.outputs, signatures, keys, mint);
  const pay = proofs.slice(0, saved.payCount);
  const change = proofs.slice(saved.payCount);
  const left = [...change, ...unused];
  if (left.length > 0 && opts.onChange) opts.onChange(encode(mint, left));
  return encode(mint, pay);
}

function unblindOutputs(outputs: SavedSwap["outputs"], signatures: Sig[], keys: Record<string, string>, mint: string): Held[] {
  const id = shortKeysetId(outputs[0].id);
  return outputs.map((o, i) => {
    const sig = signatures[i];
    const pub = keys[String(o.amount)];
    if (!sig || sig.amount !== o.amount || !pub) throw new Error("sig");
    return { mint, amount: o.amount, secret: o.secret, id, C: fromHex(unblind(sig.C_, BigInt("0x" + o.r), pub)) };
  });
}

/** NUT-09. An empty pair of arrays is `empty`. Anything else that is not a full match is `unknown`. */
async function restoreSignatures(mint: string, outputs: SavedSwap["outputs"], guard: MintGuard, allow: string[]): Promise<RestoreSigs> {
  let r: { status: number; text: string };
  try {
    const body = { outputs: outputs.map((o) => ({ amount: o.amount, id: o.id, B_: o.B_ })) };
    r = await mintFetch(mint, "/v1/restore", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }, guard, allow);
  } catch {
    return "unknown";
  }
  if (r.status !== 200) return "unknown";
  let parsed: unknown;
  try { parsed = JSON.parse(r.text); } catch { return "unknown"; }
  const outs = parsed && typeof parsed === "object" ? (parsed as { outputs?: unknown }).outputs : undefined;
  const rows = parsed && typeof parsed === "object" ? (parsed as { signatures?: unknown }).signatures : undefined;
  if (!Array.isArray(outs) || !Array.isArray(rows) || outs.length !== rows.length) return "unknown";
  if (outs.length === 0) return "empty";
  const got: (Sig | undefined)[] = new Array(outputs.length);
  let n = 0;
  for (let i = 0; i < rows.length; i++) {
    const out = outs[i] as { amount?: unknown; B_?: unknown };
    const B_ = typeof out?.B_ === "string" ? out.B_ : "";
    const amount = typeof out?.amount === "number" ? out.amount : Number.NaN;
    const C_ = signatureC(rows[i], amount);
    if (!C_ || !B_) continue;
    const idx = outputs.findIndex((o, j) => !got[j] && o.B_ === B_ && o.amount === amount);
    if (idx < 0) continue;
    got[idx] = { amount, C_ };
    n++;
  }
  if (n !== outputs.length || got.some((g) => !g)) return "unknown";
  return got as Sig[];
}

async function inputStates(mint: string, inputs: SavedSwap["inputs"], guard: MintGuard, allow: string[]): Promise<"unspent" | "spent" | "unknown"> {
  let r: { status: number; text: string };
  try {
    const body = { Ys: inputs.map((p) => secretY(p.secret)) };
    r = await mintFetch(mint, "/v1/checkstate", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }, guard, allow);
  } catch {
    return "unknown";
  }
  if (r.status !== 200) return "unknown";
  let states: unknown;
  try { states = JSON.parse(r.text).states; } catch { return "unknown"; }
  if (!Array.isArray(states) || states.length !== inputs.length) return "unknown";
  let spent = 0;
  let unspent = 0;
  for (const row of states) {
    const state = row && typeof row === "object" ? (row as { state?: unknown }).state : undefined;
    if (state === "SPENT") spent++;
    else if (state === "UNSPENT") unspent++;
  }
  if (unspent === inputs.length) return "unspent";
  if (spent === inputs.length) return "spent";
  return "unknown";
}

function signaturesOf(text: string, outputs: { amount: number }[]): Sig[] | null {
  let rows: unknown;
  try { rows = JSON.parse(text).signatures; } catch { return null; }
  if (!Array.isArray(rows) || rows.length !== outputs.length) return null;
  const out: Sig[] = [];
  for (let i = 0; i < outputs.length; i++) {
    const C_ = signatureC(rows[i], outputs[i].amount);
    if (!C_) return null;
    out.push({ amount: outputs[i].amount, C_ });
  }
  return out;
}

function signatureC(sig: unknown, amount: number): string | null {
  if (!sig || typeof sig !== "object") return null;
  const row = sig as { amount?: unknown; C_?: unknown };
  if (row.amount !== amount || typeof row.C_ !== "string") return null;
  const C_ = row.C_.toLowerCase();
  if (!/^[0-9a-f]+$/.test(C_) || C_.length % 2 !== 0) return null;
  return C_;
}

function parseSaved(saved: SavedSwap): SavedSwap | null {
  if (!saved || typeof saved.mint !== "string" || !Array.isArray(saved.inputs) || !Array.isArray(saved.outputs)) return null;
  if (!Number.isSafeInteger(saved.payCount) || saved.payCount < 1 || saved.payCount > saved.outputs.length) return null;
  if (saved.inputs.length === 0 || saved.outputs.length === 0) return null;
  const inputs: SavedSwap["inputs"] = [];
  for (const p of saved.inputs) {
    if (!p || !Number.isSafeInteger(p.amount) || p.amount <= 0 || typeof p.secret !== "string" || typeof p.id !== "string" || typeof p.C !== "string") return null;
    inputs.push({ amount: p.amount, secret: p.secret, id: p.id.toLowerCase(), C: p.C.toLowerCase() });
  }
  const outputs: SavedSwap["outputs"] = [];
  for (const o of saved.outputs) {
    if (!o || !Number.isSafeInteger(o.amount) || o.amount <= 0 || typeof o.secret !== "string" || typeof o.r !== "string" || typeof o.B_ !== "string" || typeof o.id !== "string") return null;
    if (!/^[0-9a-fA-F]+$/.test(o.r) || !/^[0-9a-fA-F]+$/.test(o.id)) return null;
    outputs.push({ amount: o.amount, secret: o.secret, r: o.r.toLowerCase(), B_: o.B_, id: o.id.toLowerCase() });
  }
  if (outputs.some((o) => o.id !== outputs[0].id)) return null;
  return { mint: saved.mint, inputs, outputs, payCount: saved.payCount };
}

function feePpk(full: string, byId: Map<string, KeysetRow>): number {
  const n = byId.get(full)?.input_fee_ppk ?? 0;
  return Number.isSafeInteger(n) && n > 0 ? n : 0;
}

function covers(rows: { amount: number; full: string }[], target: number, byId: Map<string, KeysetRow>): boolean {
  let sum = 0;
  const ppk: number[] = [];
  for (const row of rows) {
    sum += row.amount;
    ppk.push(feePpk(row.full, byId));
  }
  return sum - inputFee(ppk) >= target;
}

/** Smallest sum that still covers `target` after input fees. A tie keeps fewer proofs. */
function selectCover<T extends { amount: number; secret: string; full: string }>(proofs: T[], target: number, byId: Map<string, KeysetRow>): T[] | null {
  if (proofs.length > MAX_SELECT) return accumulate(proofs, target, byId);
  let bestMask = -1;
  let bestSum = Number.POSITIVE_INFINITY;
  let bestCount = Number.POSITIVE_INFINITY;
  const limit = 1 << proofs.length;
  for (let mask = 1; mask < limit; mask++) {
    const rows: T[] = [];
    let sum = 0;
    for (let i = 0; i < proofs.length; i++) {
      if ((mask & (1 << i)) === 0) continue;
      rows.push(proofs[i]);
      sum += proofs[i].amount;
    }
    if (sum > bestSum || sum < target) continue;
    if (sum === bestSum && rows.length >= bestCount) continue;
    if (!covers(rows, target, byId)) continue;
    bestMask = mask;
    bestSum = sum;
    bestCount = rows.length;
  }
  if (bestMask < 0) return null;
  const out: T[] = [];
  for (let i = 0; i < proofs.length; i++) if ((bestMask & (1 << i)) !== 0) out.push(proofs[i]);
  return out;
}

function accumulate<T extends { amount: number; secret: string; full: string }>(proofs: T[], target: number, byId: Map<string, KeysetRow>): T[] | null {
  const sorted = [...proofs].sort((a, b) => a.amount - b.amount || (a.secret < b.secret ? -1 : a.secret > b.secret ? 1 : 0));
  const chosen: T[] = [];
  for (const p of sorted) {
    chosen.push(p);
    if (covers(chosen, target, byId)) return chosen;
  }
  return null;
}

/** A subset of `proofs` whose amounts add up to `target` exactly, or null. */
function exactSubset(proofs: Held[], target: number): Held[] | null {
  if (!Number.isSafeInteger(target) || target <= 0 || target > 100_000) return null;
  const from: ({ i: number; prev: number } | null | undefined)[] = new Array(target + 1).fill(undefined);
  from[0] = null;
  proofs.forEach((p, i) => {
    for (let s = target; s >= p.amount; s--) {
      if (from[s] === undefined && from[s - p.amount] !== undefined) from[s] = { i, prev: s - p.amount };
    }
  });
  if (from[target] === undefined) return null;
  const out: Held[] = [];
  for (let s = target; s > 0;) {
    const step = from[s];
    if (!step) return null;
    out.push(proofs[step.i]);
    s = step.prev;
  }
  return out;
}

function load(source: CashuPaySource): { mint: string; proofs: Held[] } {
  if (typeof source.token === "string") {
    let t: ReturnType<typeof decodeToken>;
    try { t = decodeToken(source.token); } catch { throw new AgentError("pay", "token"); }
    if (t.unit !== CASHU_UNIT) throw new AgentError("pay", "token");
    let mint: string;
    try { mint = mintKey(t.mint); } catch { throw new AgentError("pay", "token"); }
    return { mint, proofs: t.proofs.map((p) => ({ mint, amount: p.amount, secret: p.secret, id: p.id, C: p.C })) };
  }
  if (!source.proofs || source.proofs.length === 0 || typeof source.mint !== "string") throw new AgentError("pay", "no proofs");
  let mint: string;
  try { mint = mintKey(source.mint); } catch { throw new AgentError("pay", "mint"); }
  const proofs = source.proofs.map((p) => {
    if (!Number.isSafeInteger(p.amount) || p.amount <= 0 || typeof p.secret !== "string" || typeof p.id !== "string" || typeof p.C !== "string") throw new AgentError("pay", "proofs");
    return { mint, amount: p.amount, secret: p.secret, id: fromHex(p.id.toLowerCase()), C: fromHex(p.C.toLowerCase()) };
  });
  return { mint, proofs };
}

function encode(mint: string, proofs: Held[]): string {
  const wire: CashuProof[] = proofs.map((p) => ({ amount: p.amount, secret: p.secret, id: p.id, C: p.C }));
  return encodeTokenV4({ mint, unit: CASHU_UNIT, proofs: wire });
}

async function keysets(mint: string, allow: string[], guard: MintGuard): Promise<KeysetRow[]> {
  const r = await mintFetch(mint, "/v1/keysets", { method: "GET" }, guard, allow);
  if (r.status !== 200) throw new AgentError("pay", "mint unavailable", r.status);
  const rows = JSON.parse(r.text).keysets;
  if (!Array.isArray(rows)) throw new AgentError("pay", "mint unavailable");
  return rows.map((k: { id?: unknown; unit?: unknown; active?: unknown; input_fee_ppk?: unknown; final_expiry?: unknown }) => ({
    id: String(k.id ?? "").toLowerCase(),
    unit: String(k.unit ?? ""),
    active: k.active === true,
    input_fee_ppk: typeof k.input_fee_ppk === "number" && Number.isSafeInteger(k.input_fee_ppk) ? k.input_fee_ppk : 0,
    final_expiry: typeof k.final_expiry === "number" && Number.isSafeInteger(k.final_expiry) ? k.final_expiry : null,
  })).filter((k: { id: string }) => /^01[0-9a-f]{64}$/.test(k.id));
}

async function loadKeys(mint: string, id: string, allow: string[], guard: MintGuard): Promise<Record<string, string>> {
  const r = await mintFetch(mint, "/v1/keys/" + id, { method: "GET" }, guard, allow);
  if (r.status !== 200) throw new AgentError("pay", "mint unavailable", r.status);
  const keys = JSON.parse(r.text).keysets?.[0]?.keys;
  if (!keys || typeof keys !== "object") throw new AgentError("pay", "mint unavailable");
  const out: Record<string, string> = {};
  for (const [amount, pk] of Object.entries(keys)) if (typeof pk === "string") out[amount] = pk.toLowerCase();
  return out;
}
