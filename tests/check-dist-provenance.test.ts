// publishConfig.provenance must be exactly false in every packages/*/package.json.
// The build check names the package when the field is missing or true.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdtempSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { packageProvenance, provenanceFault } from "../scripts/check-dist.mjs";

const PACKAGES = fileURLToPath(new URL("../packages/", import.meta.url));
const FOUR = ["@attackfee/widget", "@attackfee/server", "@attackfee/agent", "@attackfee/mcp"];

function message(name: string) {
  return `check-dist: ${name} publishConfig.provenance must be false`;
}

test("a package missing publishConfig.provenance fails", () => {
  assert.equal(provenanceFault({ name: "@attackfee/widget", publishConfig: { access: "public" } }), message("@attackfee/widget"));
  assert.equal(provenanceFault({ name: "@attackfee/mcp" }), message("@attackfee/mcp"));
});

test("publishConfig.provenance true fails", () => {
  assert.equal(
    provenanceFault({ name: "@attackfee/server", publishConfig: { access: "public", provenance: true } }),
    message("@attackfee/server"),
  );
});

test("publishConfig.provenance false passes", () => {
  assert.equal(provenanceFault({ name: "@attackfee/agent", publishConfig: { access: "public", provenance: false } }), "");
  assert.equal(provenanceFault({ name: "@attackfee/widget", publishConfig: { provenance: false } }), "");
});

test("a package directory missing the field fails, true fails, and false passes", () => {
  const root = mkdtempSync(join(tmpdir(), "attackfee-provenance-"));
  try {
    writePkg(root, "missing-field", { name: "@attackfee/missing", publishConfig: { access: "public" } });
    writePkg(root, "flag-true", { name: "@attackfee/flagged", publishConfig: { provenance: true } });
    writePkg(root, "flag-false", { name: "@attackfee/clear", private: true, publishConfig: { provenance: false } });
    mkdirSync(join(root, "no-manifest"));
    const rows = packageProvenance(root);
    const fault = (name: string) => rows.find((row) => row.name === name)?.fault;
    assert.equal(rows.length, 3);
    assert.equal(fault("@attackfee/missing"), message("@attackfee/missing"));
    assert.equal(fault("@attackfee/flagged"), message("@attackfee/flagged"));
    assert.equal(fault("@attackfee/clear"), "");
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("widget, server, agent and mcp pass, and every package.json is checked", () => {
  const rows = packageProvenance(PACKAGES);
  const byName = new Map(rows.map((row) => [row.name, row.fault]));
  for (const name of FOUR) assert.equal(byName.get(name), "", name);
  assert.deepEqual(rows.map((row) => row.fault).filter(Boolean), []);
  const onDisk = readdirSync(PACKAGES, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && existsSync(join(PACKAGES, entry.name, "package.json"))).length;
  assert.equal(rows.length, onDisk);
  assert.ok(onDisk > FOUR.length, "the check reads past the four public packages");
  for (const name of FOUR) {
    const meta = JSON.parse(readFileSync(join(PACKAGES, dirFor(name), "package.json"), "utf8"));
    assert.equal(meta.name, name);
    assert.equal(meta.publishConfig.provenance, false);
  }
});

function dirFor(name: string) {
  return name === "@attackfee/server" ? "server-node" : name.slice("@attackfee/".length);
}

function writePkg(root: string, dir: string, meta: unknown) {
  const dest = join(root, dir);
  mkdirSync(dest);
  writeFileSync(join(dest, "package.json"), JSON.stringify(meta));
}
