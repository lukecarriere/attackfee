// /pricing: one page that answers what Attackfee costs. Live USD per class comes from
// GET /v1/price in the browser. The HTML never hardcodes a dollar figure.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdtempSync, readFileSync } from "node:fs";
import { createServer, type Server } from "node:http";
import { tmpdir } from "node:os";
import { join, extname } from "node:path";
import { chromium } from "playwright";
import { shellSkip } from "./needs-setup.ts";
import { drain } from "./helpers.ts";
// @ts-ignore plain JS build script
import { build, SITE_NAV, discoveryFiles, pagePath } from "../website/build.mjs";
// @ts-ignore plain JS helper
import { lintText, lintVendor } from "../scripts/copy-lib.mjs";

const SITE = "https://site.example";
const ROOT = new URL("..", import.meta.url).pathname;
const CLASSES = [
  ["search", "Search"],
  ["write", "Write"],
  ["account", "Account"],
  ["admin", "Admin"],
] as const;
const DESCRIPTION = "Attackfee is free to run on your own server. People never pay money. An automated client does background work or pays per action over HTTP 402; current prices are at /v1/price.";
const BANNED = /\b(revenue|payout|earn|cashu|l402|sats|bitcoin|lightning|captcha)\b/i;

const dir = build(mkdtempSync(join(tmpdir(), "attackfee-pricing-")) + "/", SITE, () => {});
const htmlPath = dir + "pricing.html";

test("the built site has /pricing with four classes, no hardcoded dollar figure, and a /v1/price fallback per class", () => {
  assert.equal(existsSync(htmlPath), true, "website build writes pricing.html");
  const h = readFileSync(htmlPath, "utf8");
  assert.match(h, /<title>Pricing · Attackfee<\/title>/);
  assert.match(h, /<h1>Pricing<\/h1>/);
  assert.ok(h.includes(`<meta name="description" content="${DESCRIPTION}">`), "meta description");
  assert.match(h, /<h2>For site owners<\/h2>/);
  assert.match(h, /<h2>For people<\/h2>/);
  assert.match(h, /<h2>For automated clients<\/h2>/);
  assert.match(h, /<h2>Payments on your own server<\/h2>/);
  assert.ok(h.includes("On attackfee.dev, a write costs under a cent."));
  assert.equal([...h.matchAll(/\$0\.[0-9]/g)].length, 0, "no dollar figure in the HTML");
  assert.ok([...h.matchAll(/See \/v1\/price/g)].length >= 4, "no-JS fallback per class");
  for (const [cls, label] of CLASSES) {
    assert.ok(h.includes(label), label);
    assert.ok(h.includes(`href="/v1/price?action=${cls}"`), cls + " fallback link");
  }
  assert.doesNotMatch(h, /amount_msat/);
  assert.equal((h.match(BANNED) ?? []).length, 0, "banned words stay off /pricing");
  assert.deepEqual([...lintText("website/dist/pricing.html", h), ...lintVendor("website/dist/pricing.html", h)], []);
  assert.ok(SITE_NAV.some((n: [string, string]) => n[0] === "/pricing" && n[1] === "Pricing"), "nav label Pricing");
  const limits = SITE_NAV.findIndex((n: [string, string]) => n[1] === "Limits");
  assert.equal(SITE_NAV[limits + 1]?.[0], "/pricing", "Pricing follows Limits");
  assert.ok(discoveryFiles().includes("pricing"));
  assert.equal(pagePath("pricing"), "/pricing");
  const home = readFileSync(dir + "index.html", "utf8");
  assert.match(home, /<a href="\/pricing">Pricing<\/a>/);
  const sm = readFileSync(dir + "sitemap.xml", "utf8");
  assert.equal([...sm.matchAll(/\/pricing<\/loc>/g)].length, 1);
  const llms = readFileSync(dir + "llms.txt", "utf8");
  assert.equal([...llms.matchAll(/\/pricing/g)].length, 1);
  assert.ok(llms.includes(`](${SITE}/pricing): ${DESCRIPTION}`));
  const copy = readFileSync(ROOT + "docs/copy.md", "utf8");
  assert.ok(copy.includes(DESCRIPTION), "docs/copy.md records the pricing description");
});

let server: Server;
let base = "";
const TYPES: Record<string, string> = { html: "text/html; charset=utf-8", css: "text/css", js: "text/javascript", woff2: "font/woff2", png: "image/png", ico: "image/x-icon", svg: "image/svg+xml" };
const PRICES: Record<string, string> = { search: "0.0013", write: "0.0050", account: "0.0125", admin: "0.0250" };

before(async () => {
  server = createServer((req, res) => {
    const url = new URL(req.url ?? "/", "http://127.0.0.1");
    if (url.pathname === "/v1/price") {
      const action = url.searchParams.get("action") ?? "";
      const usd = PRICES[action];
      if (!usd) { res.writeHead(400, { "content-type": "application/json" }).end(JSON.stringify({ error: "bad_action" })); return; }
      res.writeHead(200, { "content-type": "application/json" }).end(JSON.stringify({ action, usd }));
      return;
    }
    let path = url.pathname;
    if (path.endsWith("/")) path = path.slice(0, -1);
    let file = path === "" ? "index.html" : path.replace(/^\//, "");
    if (!extname(file)) file = file + ".html";
    if (file.includes("..") || !existsSync(dir + file)) { res.writeHead(404).end(); return; }
    const ext = extname(file).slice(1);
    res.writeHead(200, { "content-type": TYPES[ext] ?? "application/octet-stream" }).end(readFileSync(dir + file));
  });
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
  base = `http://127.0.0.1:${(server.address() as { port: number }).port}`;
});
after(() => server?.close());

test("pricing cells fill from /v1/price, and a blocked price request keeps the fallback", { skip: shellSkip() }, async () => {
  const browser = await chromium.launch();
  try {
    for (const width of [1280, 390]) {
      const ctx = await browser.newContext({ viewport: { width, height: width > 760 ? 800 : 844 } });
      const page = await ctx.newPage();
      const res = await page.goto(base + "/pricing", { waitUntil: "networkidle" });
      assert.equal(res!.status(), 200, "pricing " + width);
      await page.evaluate(() => document.fonts.ready);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true, `pricing ${width}: no sideways scroll`);
      for (const [cls] of CLASSES) {
        const cell = page.locator(`[data-price="${cls}"]`);
        assert.equal(await cell.innerText(), "$" + PRICES[cls], cls + " live usd");
      }
      await ctx.close();
    }

    const blocked = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const page = await blocked.newPage();
    await page.route("**/v1/price**", (route) => route.abort());
    assert.equal((await page.goto(base + "/pricing", { waitUntil: "networkidle" }))!.status(), 200);
    for (const [cls] of CLASSES) {
      const cell = page.locator(`[data-price="${cls}"]`);
      assert.equal((await cell.innerText()).trim(), "See /v1/price", cls + " fallback");
      assert.equal(await cell.locator("a").getAttribute("href"), `/v1/price?action=${cls}`);
    }
    await blocked.close();
  } finally {
    await browser.close();
  }
});

test("GET /pricing HTML from a static serve has no dollar figure", async () => {
  const r = await fetch(base + "/pricing");
  assert.equal(r.status, 200);
  const body = await r.text();
  assert.equal([...body.matchAll(/\$0\.[0-9]/g)].length, 0);
  await drain(await fetch(base + "/v1/price?action=write"));
});
