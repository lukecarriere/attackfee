// Without the PHP library, tests/php/run-gate.php used to exit 0 with empty stdout.
// npm test and CI then looked like the gate cases had passed. Those cases sign
// passes and relay Cashu through that library, so a missing library is a skip,
// and the skip has to show on stdout.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, renameSync } from "node:fs";
import { phpSkip } from "./needs-setup.ts";

const AUTOLOAD = "packages/server-php/vendor/autoload.php";
const HIDDEN = AUTOLOAD + ".gate-skip-hidden";

function runGate() {
  return spawnSync("php", ["tests/php/run-gate.php"], { encoding: "utf8" });
}

function withoutLibrary(fn: () => void): void {
  const had = existsSync(AUTOLOAD);
  if (had) renameSync(AUTOLOAD, HIDDEN);
  try {
    fn();
  } finally {
    if (had && existsSync(HIDDEN)) renameSync(HIDDEN, AUTOLOAD);
  }
}

test("without the PHP library, run-gate.php reports a visible skip on stdout", () => {
  withoutLibrary(() => {
    const r = runGate();
    const detail = `status=${r.status}\nstdout:\n${r.stdout ?? ""}\nstderr:\n${r.stderr ?? ""}`;
    assert.equal(r.status, 0, detail);
    assert.match(r.stdout ?? "", /^SKIP .+$/m, "stdout must name the skip; a quiet exit 0 hides that the gate cases did not run\n" + detail);
    assert.match(r.stdout ?? "", /PHP .* gate: 0 passed, 0 failed, 1 skipped/, detail);
    assert.doesNotMatch(r.stdout ?? "", /^ok   /m, detail);
    assert.doesNotMatch(r.stdout ?? "", /68 passed/, detail);
    assert.match(r.stderr ?? "", /packages\/server-php\/vendor\/autoload\.php is missing\. Run npm run setup\./, detail);
  });
});

test("with the PHP library, run-gate.php runs all 68 cases", { skip: phpSkip() }, () => {
  const r = runGate();
  const detail = `status=${r.status}\nstdout:\n${r.stdout ?? ""}\nstderr:\n${r.stderr ?? ""}`;
  assert.equal(r.status, 0, detail);
  assert.match(r.stdout ?? "", /PHP .* gate: 68 passed, 0 failed/, detail);
  assert.equal((r.stdout ?? "").match(/^ok   /gm)?.length, 68, detail);
  assert.doesNotMatch(r.stdout ?? "", /^SKIP /m, detail);
});
