// /openapi.json: OpenAPI 3.1 for the public API, generated at build time. A new
// non-test route literal in handler.ts or site.ts must appear as a path or on the
// internal-routes list.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
// @ts-ignore plain JS build script
import { build } from "../website/build.mjs";

/** Routes the worker answers that are not part of the public OpenAPI document. */
const INTERNAL_ROUTES = [
  "/v1/demo/agent",
  "/attackfee/v1/attackfee.js",
  "/attackfee/v1/attackfee.worker.js",
];

/** `path === "/..."` and `url.pathname === "/..."` literals, minus `/v1/test/`. */
function publicRouteLiterals(...sources: string[]) {
  const found = new Set<string>();
  for (const src of sources) {
    for (const m of src.matchAll(/(?:path|url\.pathname) === "(\/[^"]+)"/g)) {
      if (!m[1].startsWith("/v1/test/")) found.add(m[1]);
    }
  }
  return [...found].sort();
}

const SITE = "https://site.example";
const ROOT = new URL("..", import.meta.url).pathname;
const REQUIRED = ["/v1/health", "/v1/price", "/v1/challenge", "/v1/redeem", "/v1/status", "/v1/siteverify", "/demo/contact", "/demo/stats", "/demo/stats/daily", "/.well-known/attackfee.json", "/.well-known/agents.json"];

const dir = build(mkdtempSync(join(tmpdir(), "attackfee-openapi-")) + "/", SITE, () => {});

test("every public worker route has an OpenAPI path", () => {
  assert.equal(existsSync(dir + "openapi.json"), true, "the build writes openapi.json");
  const raw = readFileSync(dir + "openapi.json", "utf8");
  const doc = JSON.parse(raw);
  assert.equal(doc.openapi, "3.1.0");
  assert.equal(doc.info.title, "Attackfee API");
  assert.equal(doc.info.version, "1.0.0");
  assert.equal(doc.info.description, "Write-side security for websites and APIs. Reads stay free. Each protected write needs a pass, earned with background work or paid per action over HTTP 402.");
  assert.deepEqual(doc.servers, [{ url: SITE }]);
  assert.equal(JSON.stringify(doc.servers).includes("attackfee.dev"), false, "servers come from ATTACKFEE_SITE_URL");
  const paths = Object.keys(doc.paths);
  for (const p of REQUIRED) assert.ok(paths.includes(p), p);
  assert.equal(paths.some((p) => p.startsWith("/v1/test")), false, "no /v1/test path");
  assert.equal(paths.includes("/v1/demo/agent"), false, "pay path internals stay out");
  assert.equal(doc.paths["/demo/contact"].post.responses["402"] != null && doc.paths["/demo/contact"].post.responses["403"] != null, true);
  const pay402 = doc.paths["/demo/contact"].post.responses["402"];
  assert.ok(pay402.headers?.["WWW-Authenticate"] || pay402.headers?.["www-authenticate"]);
  assert.ok(pay402.headers?.["X-Cashu"] || pay402.headers?.["x-cashu"]);
  const body = JSON.stringify(pay402);
  assert.ok(body.includes("challenge_url"));
  assert.equal(doc.components.securitySchemes.AttackfeePass.type, "apiKey");
  assert.equal(doc.components.securitySchemes.AttackfeePass.in, "header");
  assert.equal(doc.components.securitySchemes.AttackfeePass.name, "Authorization");

  const literals = publicRouteLiterals(
    readFileSync(ROOT + "packages/edge-cf/src/handler.ts", "utf8"),
    readFileSync(ROOT + "packages/edge-cf/src/site.ts", "utf8"),
  );
  const missing = literals.filter((p: string) => !paths.includes(p) && !INTERNAL_ROUTES.includes(p));
  assert.deepEqual(missing, [], "every public route literal is an OpenAPI path or an internal route");
  for (const p of INTERNAL_ROUTES) assert.equal(paths.includes(p), false, p + " stays off the public document");

  const llms = readFileSync(dir + "llms.txt", "utf8");
  assert.ok(llms.includes(`](${SITE}/openapi.json)`), "llms.txt links OpenAPI");
  const ask = readFileSync(dir + "docs/ask.html", "utf8");
  assert.ok(ask.includes("GET /openapi.json"), "/docs/ask names the OpenAPI file");
  const headers = readFileSync(ROOT + "website/_headers", "utf8") + "\n" + readFileSync(dir + "_headers", "utf8");
  assert.match(headers, /\/openapi\.json/);
});

test("OpenAPI servers follow the site root passed to the build, never a hardcoded host", () => {
  const other = "https://docs.site.example";
  const otherDir = build(mkdtempSync(join(tmpdir(), "attackfee-openapi-other-")) + "/", other, () => {});
  const doc = JSON.parse(readFileSync(otherDir + "openapi.json", "utf8"));
  assert.deepEqual(doc.servers, [{ url: other }]);
  const src = existsSync(ROOT + "scripts/gen-openapi.mjs") ? readFileSync(ROOT + "scripts/gen-openapi.mjs", "utf8") : "";
  assert.equal(src.includes("attackfee.dev"), false);
  assert.equal(readFileSync(dir + "openapi.json", "utf8").includes("https://attackfee.dev"), false);
});
