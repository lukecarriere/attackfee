// The edge bundle imports the widget files as text. A fresh checkout has no
// packages/widget/dist (and no generated strings), so build them before that bundle.
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";

const DIST_FILES = ["attackfee.js", "attackfee.worker.js"];

/** Build packages/widget when its dist is missing. A dist that is already there is left as it is. */
export function ensureWidgetDist(root: string): void {
  const dist = root + "packages/widget/dist/";
  if (DIST_FILES.every((name) => existsSync(dist + name))) return;
  const strings = root + "packages/widget/src/strings.gen.ts";
  if (!existsSync(strings)) execFileSync(process.execPath, [root + "scripts/gen-strings.mjs"], { cwd: root, stdio: "inherit" });
  execFileSync(process.execPath, [root + "packages/widget/build.mjs"], { cwd: root, stdio: "inherit" });
}
