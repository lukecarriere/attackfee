// The suite skips the headless shell and the PHP library with one helper.
// A checkout where setup has been run must not skip those checks. A checkout
// where it has not must skip them, and the PHP runners must exit 0.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import { PHP_SKIP, SHELL_SKIP, phpSkip, shellSkip } from "./needs-setup.ts";

const RUNNERS = ["run-vectors.php", "run-settlement-vectors.php", "run-issuer.php", "run-cashu-relay.php", "run-gate.php"];

test("shell and PHP skips use one helper and say to run npm run setup", () => {
  assert.match(SHELL_SKIP, /Run npm run setup\./);
  assert.match(PHP_SKIP, /Run npm run setup\./);
  assert.equal(shellSkip(), chromiumReady() ? false : SHELL_SKIP);
  assert.equal(phpSkip(), phpReady() ? false : PHP_SKIP);

  for (const name of readdirSync("tests")) {
    if (!name.endsWith(".test.ts") || name === "needs-setup.test.ts") continue;
    const text = readFileSync("tests/" + name, "utf8");
    if (text.includes("chromium.launch(")) assert.match(text, /shellSkip\(/, name + " launches the shell without shellSkip()");
    const loadsPhp = text.includes("packages/server-php/vendor/autoload.php") || /execFileSync\(\s*"php",\s*\[\s*"tests\/php\/run-issuer\.php"/.test(text);
    if (loadsPhp) assert.match(text, /phpSkip\(/, name + " loads the PHP library without phpSkip()");
  }
  for (const name of RUNNERS) {
    const text = readFileSync("tests/php/" + name, "utf8");
    assert.match(text, /attackfee_(?:autoload_or_skip|skip_without_autoload)\(/, name);
    assert.doesNotMatch(text, /require __DIR__ \. '\/\.\.\/\.\.\/packages\/server-php\/vendor\/autoload\.php'/, name);
  }
});

test("a prepared checkout runs the shell and PHP checks", { skip: shellSkip() || phpSkip() }, () => {
  assert.equal(shellSkip(), false);
  assert.equal(phpSkip(), false);
});

test("PHP runners exit 0 and name npm run setup when the library is absent", { skip: phpSkip() ? false : "PHP library is installed" }, () => {
  for (const name of RUNNERS) {
    const r = spawnSync("php", ["tests/php/" + name], { encoding: "utf8" });
    assert.equal(r.status, 0, name + "\n" + r.stderr);
    assert.match(r.stderr ?? "", new RegExp(PHP_SKIP.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")), name);
  }
});

function chromiumReady(): boolean {
  return shellSkip() === false;
}
function phpReady(): boolean {
  return phpSkip() === false;
}
