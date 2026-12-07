// Child-process guard for tests/cli-help.test.ts. A bin that ignores --help
// and starts work hits one of these and exits before the help assertion can pass.
import net from "node:net";

net.Server.prototype.listen = function listen() {
  process.stderr.write("listen called\n");
  process.exit(3);
};

globalThis.fetch = async function fetch() {
  process.stderr.write("fetch called\n");
  process.exit(4);
};
