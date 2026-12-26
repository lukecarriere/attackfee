// /llms-full.txt already joins every Markdown twin. /pricing and /docs/http-402
// must appear, and contributor docs must stay out.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
// @ts-ignore plain JS build script
import { build, discoveryFiles, pagePath, DOC_PAGES } from "../website/build.mjs";
import { twinPath } from "../website/agent-text.mjs";

const SITE = "https://site.example";
const ROOT = new URL("..", import.meta.url).pathname;
const dir = build(mkdtempSync(join(tmpdir(), "attackfee-llms-full-")) + "/", SITE, () => {});

test("llms-full.txt holds every docs page and no contributor doc", () => {
  assert.equal(existsSync(dir + "llms-full.txt"), true);
  const full = readFileSync(dir + "llms-full.txt", "utf8");
  for (const p of DOC_PAGES) {
    const md = readFileSync(dir + twinPath(p.file).slice(1), "utf8");
    assert.ok(full.includes(`Source: ${SITE}${pagePath(p.file)}`), p.file + " source line");
    assert.ok(full.includes(md), p.file + " twin");
  }
  assert.ok(full.includes(`Source: ${SITE}/pricing`), "/pricing is in llms-full.txt");
  assert.ok(full.includes(`Source: ${SITE}/docs/http-402`), "/docs/http-402 is in llms-full.txt");
  assert.ok(full.includes(readFileSync(dir + "pricing.md", "utf8")), "pricing twin");
  assert.ok(full.includes(readFileSync(dir + "docs/http-402.md", "utf8")), "http-402 twin");
  assert.equal(/Contributor documentation/i.test(full), false);
  assert.equal(full.includes("docs/copy.md"), false);
  assert.equal(full.includes("docs/adapters.md"), false);
  const copy = readFileSync(ROOT + "docs/copy.md", "utf8");
  assert.equal(full.includes(copy.slice(0, 80)), false, "copy.md body is not pasted in");
  // Existing generation stays: every sitemap twin, in sitemap order.
  let at = 0;
  for (const file of discoveryFiles()) {
    const md = readFileSync(dir + twinPath(file).slice(1), "utf8");
    const head = `Source: ${SITE}${pagePath(file)}\n\n`;
    const i = full.indexOf(head + md, at);
    assert.ok(i >= at, file + ": in llms-full.txt, in order");
    at = i + head.length + md.length;
  }
});
