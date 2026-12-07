// Restores the old provenance check, which rejected only true. A package that omits the field
// must fail. The source is restored afterwards.
// The TAP reporter is named explicitly: from Node 23 the default reporter for piped output is spec,
// which has no "# fail N" line. A mutant counts as killed only when the run exits non-zero and TAP
// reports at least one failing test.
import { spawnSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";

const file = "scripts/check-dist.mjs";
const original = readFileSync(file, "utf8");

const mutants = [
  {
    name: "provenance check rejects only true",
    from: "if (meta?.publishConfig?.provenance !== false) {",
    to: "if (meta?.publishConfig?.provenance === true) {",
  },
];

function run() {
  return spawnSync(process.execPath, ["--test", "--test-reporter=tap", "--test-concurrency=1", "tests/check-dist-provenance.test.ts"], {
    encoding: "utf8",
    maxBuffer: 16 * 1024 * 1024,
  });
}

function tapCount(text, label) {
  const match = new RegExp(`^# ${label} (\\d+)$`, "m").exec(text);
  return match ? Number(match[1]) : null;
}

let survived = 0;
try {
  for (const mutant of mutants) {
    if (!original.includes(mutant.from)) throw new Error(mutant.name + ": anchor missing");
    if (original.includes(mutant.to)) throw new Error(mutant.name + ": already the old check");
    writeFileSync(file, original.replace(mutant.from, mutant.to));
    const result = run();
    const text = (result.stdout || "") + (result.stderr || "");
    const tests = tapCount(text, "tests");
    const fail = tapCount(text, "fail");
    const skipped = tapCount(text, "skipped");
    const failed = result.status !== 0 && fail !== null && fail > 0;
    if (failed) console.log(`killed: ${mutant.name} (fail ${fail} of ${tests}, skipped ${skipped})`);
    else {
      survived++;
      console.error(`survived: ${mutant.name} (exit ${result.status}, fail ${fail} of ${tests})`);
      console.error(text.slice(-2000));
    }
  }
} finally {
  writeFileSync(file, original);
}

if (survived > 0) {
  console.error(survived + " mutant(s) survived");
  process.exit(1);
}
console.log("provenance mutants: " + mutants.length + " killed");
