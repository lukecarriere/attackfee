#!/usr/bin/env node
// What a clean checkout needs before npm test: the PHP library and the Chromium
// headless shell. Does not build. The pay suite builds the widget when dist is
// missing (tests/ensure-widget.ts), and npm test builds before the suite.
//
//   npx playwright install chromium --only-shell
//
// --with-deps is tried first so the shell can launch. When system packages cannot
// be installed, the shell is downloaded on its own.
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));

function run(cmd, args, cwd) {
  const result = spawnSync(cmd, args, { cwd, stdio: "inherit" });
  return result.status === null ? 1 : result.status;
}

const composer = run("composer", ["install", "--no-interaction", "--no-progress"], root + "packages/server-php");
if (composer !== 0) process.exit(2);

function installShell(withDeps) {
  const args = ["playwright", "install"];
  if (withDeps) args.push("--with-deps");
  args.push("chromium", "--only-shell");
  return run("npx", args, root);
}

if (installShell(true) !== 0) {
  console.error("playwright install --with-deps failed; installing the browser without system packages");
  if (installShell(false) !== 0) process.exit(3);
}
