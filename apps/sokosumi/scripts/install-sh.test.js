// Tests for assets/cli/install.sh, the one-line CLI installer served at
// /cli/install.sh. Each case runs the script under a PATH of stub binaries
// (node, npm, curl, sokosumi), so nothing here touches the real npm or network.
// The `curl` stub serves files from a fake GitHub laid out on disk.
//
//   node --test apps/sokosumi/scripts/install-sh.test.js

const { test, after } = require("node:test");
const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const crypto = require("node:crypto");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const SCRIPT = path.join(__dirname, "..", "assets", "cli", "install.sh");
const API = "api.github.com/repos/masumi-network/sokosumi/releases?per_page=100";
const DOWNLOAD = "github.com/masumi-network/sokosumi/releases/download";

// Absolute path of a tool on the real PATH, or null.
function which(bin) {
  const r = spawnSync("/bin/sh", ["-c", `command -v ${bin}`], { encoding: "utf8" });
  return r.status === 0 ? r.stdout.trim() : null;
}
const has = (bin) => Boolean(which(bin));

// The releases API, newest first: a newer macOS app release, a draft and a
// prerelease CLI release, a CLI release whose files CLI publish hasn't
// attached yet, then the CLI releases an install should pick from.
const SUMS = [{ name: "SHA256SUMS" }];
const RELEASES = [
  { tag_name: "macos-v3.0.0", draft: false, prerelease: false, assets: SUMS },
  { tag_name: "cli-v2.2.0", draft: true, prerelease: false, assets: SUMS },
  { tag_name: "cli-v2.1.0-rc.1", draft: false, prerelease: true, assets: SUMS },
  { tag_name: "cli-v2.0.1", draft: false, prerelease: false, assets: [] },
  { tag_name: "cli-v1.9.0", draft: false, prerelease: false, assets: SUMS },
  { tag_name: "cli-v2.0.0", draft: false, prerelease: false, assets: SUMS },
];
const tarball = (version) => `fake tarball ${version}\n`;
const sha256 = (s) => crypto.createHash("sha256").update(s).digest("hex");

// A sandbox: a bin dir of stubs on PATH, an npm prefix, a fake GitHub, and a
// log of every npm and curl call. `node` reports `nodeVersion` and runs
// everything else with the real node; `npm install -g` copies the tarball it
// was given to installed.tgz and writes a fake `sokosumi` into the prefix's
// bin unless `installFails` is set.
const dirs = [];
after(() => dirs.forEach((d) => fs.rmSync(d, { recursive: true, force: true })));

// `prefixMissing`: the npm prefix does not exist yet (a fresh
// `npm config set prefix ~/.npm-global`). `shadowed`: an older sokosumi
// sits earlier on PATH than the prefix's bin. `prefixFails`: npm cannot
// even report its prefix. `badHash`, `noTgzLine`, `tarballMissing` and
// `apiFails` break the fake GitHub. `noPackageDir`: npm leaves no package
// folder, so the channel marker cannot be written.
function sandbox({
  nodeVersion = "26.1.0",
  withNode = true,
  withNpm = true,
  withCurl = true,
  prefixWritable = true,
  installFails = false,
  prefixMissing = false,
  shadowed = false,
  prefixFails = false,
  badHash = false,
  noTgzLine = false,
  tarballMissing = false,
  apiFails = false,
  noPackageDir = false,
} = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "soko-install-"));
  dirs.push(dir);
  const bin = path.join(dir, "bin");
  const prefix = path.join(dir, "prefix");
  const web = path.join(dir, "web");
  const tmp = path.join(dir, "tmp");
  const log = path.join(dir, "npm.log");
  const curlLog = path.join(dir, "curl.log");
  const installed = path.join(dir, "installed.tgz");
  const pkgDir = path.join(prefix, "lib", "node_modules", "@masumi_network", "sokosumi");
  fs.mkdirSync(bin);
  fs.mkdirSync(tmp);
  if (!prefixMissing) {
    fs.mkdirSync(path.join(prefix, "bin"), { recursive: true });
    fs.mkdirSync(path.join(prefix, "lib", "node_modules"), { recursive: true });
  }
  const stub = (name, body) => fs.writeFileSync(path.join(bin, name), `#!/bin/sh\n${body}\n`, { mode: 0o755 });
  const serve = (urlPath, body) => {
    const file = path.join(web, urlPath);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, body);
  };

  // The fake GitHub.
  if (!apiFails) serve(API, JSON.stringify(RELEASES));
  for (const version of ["2.0.0", "1.9.0", "2.1.0-rc.1"]) {
    const name = `masumi_network-sokosumi-${version}.tgz`;
    const hash = badHash ? sha256("something else") : sha256(tarball(version));
    const sums = [`${sha256("readme")}  README.md`, ...(noTgzLine ? [] : [`${hash}  ${name}`])].join("\n") + "\n";
    serve(`${DOWNLOAD}/cli-v${version}/SHA256SUMS`, sums);
    if (!tarballMissing) serve(`${DOWNLOAD}/cli-v${version}/${name}`, tarball(version));
  }

  // Besides the stubs, the script needs mktemp and rm; link only those.
  for (const tool of ["mktemp", "rm"]) fs.symlinkSync(which(tool), path.join(bin, tool));

  if (withNode) stub("node", `case "$*" in *process.versions.node*) echo ${nodeVersion.split(".")[0]} ;; *) exec "${process.execPath}" "$@" ;; esac`);
  if (withCurl) {
    stub(
      "curl",
      `out=""; url=""
while [ $# -gt 0 ]; do
  case "$1" in -o) out="$2"; shift ;; https://*) url="$1" ;; esac
  shift
done
echo "$url" >> "${curlLog}"
file="${web}/\${url#https://}"
[ -f "$file" ] || { echo "curl: (22) The requested URL returned error: 404" >&2; exit 22; }
if [ -n "$out" ]; then /bin/cat "$file" > "$out"; else /bin/cat "$file"; fi`,
    );
  }
  if (withNpm) {
    stub(
      "npm",
      `echo "$*" >> "${log}"
case "$1" in
  prefix) ${prefixFails ? "echo 'npm error config' >&2; exit 1" : `echo "${prefix}"`} ;;
  root) echo "${prefix}/lib/node_modules" ;;
  --version) echo 11.0.0 ;;
  install)
    ${
      installFails
        ? "echo 'npm error 404' >&2; exit 1"
        : `for a; do last="$a"; done
    /bin/cat "$last" > "${installed}"
    ${noPackageDir ? "" : `/bin/mkdir -p "${pkgDir}"`}
    /bin/mkdir -p "${prefix}/bin"; printf '#!/bin/sh\\necho 2.0.0\\n' > "${prefix}/bin/sokosumi"; /bin/chmod +x "${prefix}/bin/sokosumi"`
    } ;;
esac`,
    );
  }
  if (shadowed) stub("sokosumi", "echo 1.1.0");
  if (!prefixWritable) fs.chmodSync(path.join(prefix, "lib", "node_modules"), 0o555);
  // Only the stubs: the real node, npm or curl (in /usr/bin on many hosts)
  // must never be found.
  const PATH = [bin, path.join(prefix, "bin")].join(":");
  return { dir, prefix, log, curlLog, installed, pkgDir, tmp, PATH };
}

function run(box, { args = [], env = {}, shell = "sh" } = {}) {
  const r = spawnSync(which(shell), [SCRIPT, ...args], {
    env: { PATH: box.PATH, HOME: box.dir, TMPDIR: box.tmp, ...env },
    encoding: "utf8",
  });
  const lines = (file) => (fs.existsSync(file) ? fs.readFileSync(file, "utf8").trim().split("\n") : []);
  const npmCalls = lines(box.log);
  return {
    code: r.status,
    out: r.stdout + r.stderr,
    npmCalls,
    installs: npmCalls.filter((c) => c.startsWith("install")),
    curlCalls: lines(box.curlLog),
  };
}

const marker = (box) => path.join(box.pkgDir, ".install-channel");

test("parses under sh, dash and bash", () => {
  for (const shell of ["sh", "dash", "bash"].filter(has)) {
    const r = spawnSync(which(shell), ["-n", SCRIPT], { encoding: "utf8" });
    assert.equal(r.status, 0, `${shell} -n: ${r.stderr}`);
  }
});

test("shellcheck is clean (skipped when shellcheck is not installed)", { skip: !has("shellcheck") && "shellcheck not installed" }, () => {
  const r = spawnSync("shellcheck", ["--shell=sh", SCRIPT], { encoding: "utf8" });
  assert.equal(r.status, 0, r.stdout);
});

test("installs the newest cli-v release from GitHub, checks the binary, and prints the next step", () => {
  const box = sandbox();
  const r = run(box);
  assert.equal(r.code, 0, r.out);
  // Skips the newer macos-v release, the draft, the prerelease and the
  // release without SHA256SUMS, and takes the highest version, not the first.
  assert.equal(r.curlCalls[0], `https://${API}`);
  assert.ok(r.curlCalls.includes(`https://${DOWNLOAD}/cli-v2.0.0/SHA256SUMS`), r.curlCalls.join("\n"));
  assert.ok(r.curlCalls.includes(`https://${DOWNLOAD}/cli-v2.0.0/masumi_network-sokosumi-2.0.0.tgz`), r.curlCalls.join("\n"));
  assert.equal(r.installs.length, 1, r.npmCalls.join("\n"));
  assert.match(r.installs[0], /^install -g --no-fund --no-audit \/.*\/masumi_network-sokosumi-2\.0\.0\.tgz$/);
  assert.equal(fs.readFileSync(box.installed, "utf8"), tarball("2.0.0"));
  assert.match(r.out, /2\.0\.0/);
  assert.match(r.out, /sokosumi auth login/);
});

test("never installs from the npm registry package", () => {
  for (const env of [{}, { SOKOSUMI_VERSION: "1.9.0" }]) {
    const box = sandbox();
    const r = run(box, { env });
    assert.equal(r.code, 0, r.out);
    assert.ok(!r.npmCalls.some((c) => c.includes("@masumi_network/sokosumi@")), r.npmCalls.join("\n"));
  }
});

test("SOKOSUMI_VERSION downloads that cli-v release without calling the API", () => {
  const box = sandbox();
  const r = run(box, { env: { SOKOSUMI_VERSION: "1.9.0" } });
  assert.equal(r.code, 0, r.out);
  assert.ok(!r.curlCalls.some((c) => c.includes("api.github.com")), r.curlCalls.join("\n"));
  assert.ok(r.curlCalls.includes(`https://${DOWNLOAD}/cli-v1.9.0/masumi_network-sokosumi-1.9.0.tgz`), r.curlCalls.join("\n"));
  assert.match(r.installs[0], /\/masumi_network-sokosumi-1\.9\.0\.tgz$/);
  assert.equal(fs.readFileSync(box.installed, "utf8"), tarball("1.9.0"));
});

test("SOKOSUMI_VERSION=latest uses the API, and a prerelease version can be pinned", () => {
  let box = sandbox();
  let r = run(box, { env: { SOKOSUMI_VERSION: "latest" } });
  assert.equal(r.code, 0, r.out);
  assert.equal(r.curlCalls[0], `https://${API}`);
  box = sandbox();
  r = run(box, { env: { SOKOSUMI_VERSION: "2.1.0-rc.1" } });
  assert.equal(r.code, 0, r.out);
  assert.match(r.installs[0], /\/masumi_network-sokosumi-2\.1\.0-rc\.1\.tgz$/);
});

test("a tarball whose SHA-256 does not match SHA256SUMS installs nothing", () => {
  const box = sandbox({ badHash: true });
  const r = run(box);
  assert.notEqual(r.code, 0);
  assert.match(r.out, /SHA-256/);
  assert.deepEqual(r.installs, [], "npm install must not run");
  assert.ok(!fs.existsSync(marker(box)));
});

test("SHA256SUMS without a .tgz line fails", () => {
  const box = sandbox({ noTgzLine: true });
  const r = run(box);
  assert.notEqual(r.code, 0);
  assert.match(r.out, /SHA256SUMS/);
  assert.deepEqual(r.installs, [], "npm install must not run");
});

test("a failed download fails", () => {
  const box = sandbox({ tarballMissing: true });
  const r = run(box);
  assert.notEqual(r.code, 0);
  assert.match(r.out, /download/i);
  assert.deepEqual(r.installs, [], "npm install must not run");
});

test("a release that does not exist fails with its tag", () => {
  const box = sandbox();
  const r = run(box, { env: { SOKOSUMI_VERSION: "9.9.9" } });
  assert.notEqual(r.code, 0);
  assert.match(r.out, /cli-v9\.9\.9/);
  assert.deepEqual(r.installs, []);
});

test("an unreachable releases API fails and points at SOKOSUMI_VERSION", () => {
  const box = sandbox({ apiFails: true });
  const r = run(box);
  assert.notEqual(r.code, 0);
  assert.match(r.out, /SOKOSUMI_VERSION/);
  assert.deepEqual(r.installs, []);
});

test("writes the github channel marker for `sokosumi update`", () => {
  const box = sandbox();
  const r = run(box);
  assert.equal(r.code, 0, r.out);
  assert.equal(fs.readFileSync(marker(box), "utf8"), "github\n");
});

test("a marker that cannot be written warns but the install still succeeds", () => {
  const box = sandbox({ noPackageDir: true });
  const r = run(box);
  assert.equal(r.code, 0, r.out);
  assert.match(r.out, /\.install-channel/);
  assert.match(r.out, /sokosumi auth login/);
});

test("removes its download folder, also after a failure", () => {
  for (const opts of [{}, { badHash: true }]) {
    const box = sandbox(opts);
    run(box);
    assert.deepEqual(fs.readdirSync(box.tmp), []);
  }
});

test("rejects a version that is not a plain version or latest", () => {
  for (const v of ["1.0.0; rm -rf ~", "v2.0.0", "2.0", "next", "--registry=x", "2.0.0/../x"]) {
    const box = sandbox();
    const r = run(box, { env: { SOKOSUMI_VERSION: v } });
    assert.notEqual(r.code, 0, `accepted ${JSON.stringify(v)}`);
    assert.match(r.out, /SOKOSUMI_VERSION/);
    assert.deepEqual(r.curlCalls, [], "nothing may be downloaded");
    assert.deepEqual(r.installs, [], "npm install must not run");
  }
});

test("dry run resolves the version, prints what it would do, and installs nothing", () => {
  for (const opts of [{ args: ["--dry-run"] }, { env: { SOKOSUMI_DRY_RUN: "1" } }]) {
    const box = sandbox();
    const r = run(box, opts);
    assert.equal(r.code, 0, r.out);
    assert.match(r.out, /cli-v2\.0\.0\/masumi_network-sokosumi-2\.0\.0\.tgz/);
    assert.match(r.out, /npm install -g --no-fund --no-audit .*masumi_network-sokosumi-2\.0\.0\.tgz/);
    assert.ok(!r.curlCalls.some((c) => c.endsWith(".tgz")), "the tarball must not be downloaded");
    assert.deepEqual(r.installs, [], "npm install must not run");
    assert.ok(!fs.existsSync(marker(box)));
  }
});

test("without curl it says so and exits non-zero", () => {
  const box = sandbox({ withCurl: false });
  const r = run(box);
  assert.notEqual(r.code, 0);
  assert.match(r.out, /curl/);
  assert.deepEqual(r.installs, []);
});

test("without Node.js it explains where to get it and exits non-zero", () => {
  const box = sandbox({ withNode: false, withNpm: false });
  const r = run(box);
  assert.notEqual(r.code, 0);
  assert.match(r.out, /Node\.js 26/);
  assert.match(r.out, /nodejs\.org/);
});

test("on Node.js 24 it asks for 26 and exits non-zero", () => {
  const box = sandbox({ nodeVersion: "24.12.0" });
  const r = run(box);
  assert.notEqual(r.code, 0);
  assert.match(r.out, /Node\.js 26/);
  assert.match(r.out, /24/);
  assert.deepEqual(r.installs, []);
});

test("without npm it exits non-zero", () => {
  const box = sandbox({ withNpm: false });
  const r = run(box);
  assert.notEqual(r.code, 0);
  assert.match(r.out, /npm/);
});

test("a global prefix that needs root is explained, never sudo'd", { skip: process.getuid && process.getuid() === 0 && "root can write anywhere" }, () => {
  const box = sandbox({ prefixWritable: false });
  const r = run(box);
  assert.notEqual(r.code, 0);
  assert.match(r.out, /sudo sh/);
  assert.doesNotMatch(r.out, /@masumi_network\/sokosumi@/);
  assert.deepEqual(r.curlCalls, [], "nothing may be downloaded");
  assert.deepEqual(r.installs, [], "npm install must not run");
});

test("an npm failure exits non-zero", () => {
  const box = sandbox({ installFails: true });
  const r = run(box);
  assert.notEqual(r.code, 0);
  assert.doesNotMatch(r.out, /sokosumi auth login/);
});

test("running it twice is fine", () => {
  const box = sandbox();
  assert.equal(run(box).code, 0);
  const r = run(box);
  assert.equal(r.code, 0, r.out);
  assert.equal(fs.readFileSync(marker(box), "utf8"), "github\n");
});

test("also runs under bash and dash, as with `curl … | bash`", () => {
  for (const shell of ["bash", "dash"].filter(has)) {
    const box = sandbox();
    const r = run(box, { shell });
    assert.equal(r.code, 0, `${shell}: ${r.out}`);
    assert.equal(fs.readFileSync(marker(box), "utf8"), "github\n");
  }
});

test("a prefix that does not exist yet is fine when its parent is yours", () => {
  const box = sandbox({ prefixMissing: true });
  const r = run(box);
  assert.equal(r.code, 0, r.out);
  assert.equal(r.installs.length, 1, "npm install must run");
});

test("reports the version it installed, and warns about an older sokosumi earlier on PATH", () => {
  const box = sandbox({ shadowed: true });
  const r = run(box);
  assert.equal(r.code, 0, r.out);
  assert.match(r.out, /Sokosumi CLI 2\.0\.0 is installed/);
  assert.match(r.out, /older|another/i);
});

test("an npm that cannot report its prefix fails with a message", () => {
  const box = sandbox({ prefixFails: true });
  const r = run(box);
  assert.notEqual(r.code, 0);
  assert.match(r.out, /prefix/);
});
