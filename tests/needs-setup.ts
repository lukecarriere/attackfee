// One check for the two things `npm run setup` installs. A test that launches the
// headless shell or loads the PHP library skips with these reasons when they are
// absent. When setup has been run, both helpers return false and the test runs.
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { test as nodeTest, type TestContext } from "node:test";
import { chromium } from "playwright";

const ROOT = new URL("..", import.meta.url).pathname;

export const SHELL_SKIP = "Playwright chromium headless shell is not installed. Run npm run setup.";
export const PHP_SKIP = "packages/server-php/vendor/autoload.php is missing. Run npm run setup.";

/** chromium.launch() uses the headless shell. executablePath() names the full browser, which --only-shell does not download. */
export function chromiumShellInstalled(): boolean {
  try {
    const full = chromium.executablePath();
    const rev = /chromium-(\d+)/.exec(full)?.[1];
    if (!rev) return existsSync(full);
    const root = dirname(dirname(dirname(full)));
    const dir = join(root, "chromium_headless_shell-" + rev);
    const shells = [
      join(dir, "chrome-headless-shell-linux64", "chrome-headless-shell"),
      join(dir, "chrome-headless-shell-linux-arm64", "chrome-headless-shell"),
      join(dir, "chrome-headless-shell-mac-x64", "chrome-headless-shell"),
      join(dir, "chrome-headless-shell-mac-arm64", "chrome-headless-shell"),
      join(dir, "chrome-headless-shell-win64", "chrome-headless-shell.exe"),
    ];
    return shells.some((path) => existsSync(path));
  } catch {
    return false;
  }
}

export function phpVendorInstalled(): boolean {
  return existsSync(ROOT + "packages/server-php/vendor/autoload.php");
}

/** false when the shell is installed, otherwise the skip reason. */
export function shellSkip(): false | string {
  return chromiumShellInstalled() ? false : SHELL_SKIP;
}

/** false when the PHP library is installed, otherwise the skip reason. */
export function phpSkip(): false | string {
  return phpVendorInstalled() ? false : PHP_SKIP;
}

type TestFn = (t: TestContext) => void | Promise<void>;
type TestOpts = { skip?: boolean | string; timeout?: number };

/** node:test's test(), skipped when the headless shell is missing. An existing skip wins. */
export function shellTest(name: string, optsOrFn: TestOpts | TestFn, fn?: TestFn) {
  const shell = shellSkip();
  if (typeof optsOrFn === "function") return nodeTest(name, { skip: shell }, optsOrFn);
  return nodeTest(name, { ...optsOrFn, skip: optsOrFn.skip || shell }, fn!);
}
