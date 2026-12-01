#!/bin/sh
# Installs the Sokosumi CLI (@masumi_network/sokosumi) from its GitHub release.
#
#   curl -fsSL https://www.sokosumi.com/cli/install.sh | sh
#
# Each CLI release is a GitHub release tagged cli-v<version> in
# masumi-network/sokosumi. This script downloads that release's npm tarball
# and SHA256SUMS, checks the tarball's SHA-256, and installs the local file
# with `npm install -g`. It never installs the package from the npm registry,
# but npm still fetches the CLI's own dependencies (ink, react,
# @napi-rs/keyring) from there.
#
# Needs Node.js 26, npm and curl. It does not install Node.js for you, it
# never calls sudo, and it talks only to GitHub (api.github.com to find the
# newest release, github.com for the files) and, through npm, to the npm
# registry. Running it again reinstalls the same version, so it is safe to
# repeat.
#
# Options (environment variables, or flags after `sh -s --`):
#   SOKOSUMI_VERSION=2.0.0   install this version (default: latest)
#   SOKOSUMI_DRY_RUN=1       print what would happen, install nothing
#   --dry-run                same as SOKOSUMI_DRY_RUN=1
#
# Source: https://github.com/masumi-network/sokosumi-landing/blob/main/apps/sokosumi/assets/cli/install.sh

set -eu

PACKAGE="@masumi_network/sokosumi"
NODE_MAJOR=26
RELEASES="https://github.com/masumi-network/sokosumi/releases"
API="https://api.github.com/repos/masumi-network/sokosumi/releases?per_page=100"
INSTALLER="https://www.sokosumi.com/cli/install.sh"

say() { printf '%s\n' "$*"; }
fail() {
  printf 'sokosumi install: %s\n' "$*" >&2
  exit 1
}

need_node() {
  say "The Sokosumi CLI needs Node.js $NODE_MAJOR and npm." >&2
  say "Get Node.js $NODE_MAJOR from https://nodejs.org, or with a version manager:" >&2
  say "  fnm install $NODE_MAJOR    (https://github.com/Schniz/fnm)" >&2
  say "  nvm install $NODE_MAJOR    (https://github.com/nvm-sh/nvm)" >&2
  say "Then run this installer again." >&2
  exit 1
}

# Node is required anyway, so it does the parts plain sh cannot do portably
# (a regex, JSON, SHA-256). Values go in as argv, never into the code.
is_version() {
  node -e 'process.exit(/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(-[0-9A-Za-z-]+(\.[0-9A-Za-z-]+)*)?$/.test(process.argv[1]) ? 0 : 1)' "$1"
}

# The highest published CLI release that has its SHA256SUMS. The same repo
# also has macos-v* releases, drafts and prereleases to skip, and CLI publish
# attaches the files a few minutes after the release exists.
newest_version() {
  node -e '
    const list = JSON.parse(require("fs").readFileSync(process.argv[1], "utf8"));
    const key = (v) => v.split(".").map(Number);
    const newer = (a, b) => { const x = key(a), y = key(b); for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i]; return false; };
    let best = null;
    for (const r of Array.isArray(list) ? list : []) {
      if (!r || r.draft || r.prerelease || typeof r.tag_name !== "string") continue;
      const v = r.tag_name.startsWith("cli-v") ? r.tag_name.slice(5) : "";
      if (!/^\d+\.\d+\.\d+$/.test(v)) continue;
      if (!Array.isArray(r.assets) || !r.assets.some((a) => a && a.name === "SHA256SUMS")) continue;
      if (!best || newer(v, best)) best = v;
    }
    if (!best) process.exit(1);
    process.stdout.write(best);
  ' "$1"
}

# "<hash> <file>" for the .tgz line of a SHA256SUMS file. The file name must
# be a bare name, so it cannot point outside the download folder.
tarball_line() {
  node -e '
    const lines = require("fs").readFileSync(process.argv[1], "utf8").split(/\r?\n/);
    for (const line of lines) {
      const m = /^([0-9a-fA-F]{64}) [ *]([A-Za-z0-9._-]+\.tgz)$/.exec(line);
      if (m) { process.stdout.write(m[1].toLowerCase() + " " + m[2]); process.exit(0); }
    }
    process.exit(1);
  ' "$1"
}

sha256_of() {
  node -e 'process.stdout.write(require("crypto").createHash("sha256").update(require("fs").readFileSync(process.argv[1])).digest("hex"))' "$1"
}

main() {
  version="${SOKOSUMI_VERSION:-latest}"
  dry_run="${SOKOSUMI_DRY_RUN:-}"
  for arg in "$@"; do
    case "$arg" in
      --dry-run) dry_run=1 ;;
      *) fail "unknown option: $arg" ;;
    esac
  done

  command -v node >/dev/null 2>&1 || need_node
  major="$(node -p 'process.versions.node.split(".")[0]' 2>/dev/null || true)"
  case "$major" in
    "" | *[!0-9]*) fail "could not read the Node.js version from \`node\`." ;;
  esac
  if [ "$major" -lt "$NODE_MAJOR" ]; then
    say "Found Node.js $major." >&2
    need_node
  fi
  command -v npm >/dev/null 2>&1 || {
    say "Found Node.js $major, but not npm." >&2
    need_node
  }
  command -v curl >/dev/null 2>&1 || fail "curl is needed to download the CLI from GitHub. Install curl, then run this installer again."

  # A plain version like 2.0.0 or 2.1.0-rc.1, which also ends up in URLs
  # and file names, so nothing else gets through.
  if [ "$version" != latest ] && ! is_version "$version"; then
    fail "SOKOSUMI_VERSION must be a version like 2.0.0 or 2.1.0-rc.1, or latest, got: $version"
  fi

  # npm installs global packages under its prefix. When that belongs to root
  # (a system Node), say so and stop: running sudo is the user's call.
  prefix="$(npm prefix -g)" || fail "npm could not report its global prefix. Run \`npm prefix -g\` to see why."
  # npm creates whatever is missing below the nearest folder that exists, so
  # that folder is the one that has to be writable.
  target="$prefix/lib/node_modules"
  while [ ! -e "$target" ]; do
    target="${target%/*}"
    [ -n "$target" ] || target=/
  done
  if [ ! -w "$target" ]; then
    say "npm installs global packages into $prefix, and your user cannot write to $target." >&2
    say "Pick one, then run this installer again:" >&2
    say "  - install Node.js with a version manager (fnm or nvm), which keeps npm in your home folder" >&2
    say "  - point npm at a folder you own: npm config set prefix \"\$HOME/.npm-global\"" >&2
    say "    and add \$HOME/.npm-global/bin to your PATH" >&2
    say "Or install as root yourself: curl -fsSL $INSTALLER | sudo sh" >&2
    exit 1
  fi

  # Everything is downloaded into a fresh folder that goes away on exit,
  # whether the install worked or not.
  tmp="$(mktemp -d)" || fail "could not create a temporary folder."
  trap 'rm -rf "$tmp"' EXIT
  trap 'exit 1' HUP INT TERM

  if [ "$version" = latest ]; then
    curl -fsSL -o "$tmp/releases.json" "$API" ||
      fail "could not list the releases at $API. If GitHub is rate-limiting you, pick a version from $RELEASES and set SOKOSUMI_VERSION=<version>."
    version="$(newest_version "$tmp/releases.json")" || fail "found no published CLI release (cli-v*) at $RELEASES."
    is_version "$version" || fail "the newest CLI release has an unexpected tag: cli-v$version"
  fi

  tag="cli-v$version"
  base="$RELEASES/download/$tag"
  curl -fsSL -o "$tmp/SHA256SUMS" "$base/SHA256SUMS" ||
    fail "could not download $base/SHA256SUMS. Check that the release $tag exists: $RELEASES/tag/$tag"
  line="$(tarball_line "$tmp/SHA256SUMS")" || fail "SHA256SUMS in release $tag lists no .tgz file."
  expected="${line%% *}"
  file="${line#* }"

  if [ -n "$dry_run" ]; then
    say "Dry run. Node.js $major, npm prefix $prefix."
    say "Would download: $base/$file"
    say "Would check its SHA-256 against $base/SHA256SUMS"
    say "Would run: npm install -g --no-fund --no-audit <download folder>/$file"
    say "Would then check: sokosumi --version"
    return 0
  fi

  say "Downloading the Sokosumi CLI $version from GitHub..."
  curl -fsSL -o "$tmp/$file" "$base/$file" || fail "could not download $base/$file."
  actual="$(sha256_of "$tmp/$file")" || fail "could not compute the SHA-256 of $file."
  if [ "$actual" != "$expected" ]; then
    say "SHA256SUMS lists $expected" >&2
    say "the download has  $actual" >&2
    fail "the SHA-256 of $file does not match SHA256SUMS in release $tag. Nothing was installed."
  fi

  say "Installing $file with npm (Node.js $major)..."
  npm install -g --no-fund --no-audit "$tmp/$file" || fail "npm install failed. The npm output above says why."

  # Tells `sokosumi update` that this install follows GitHub releases. The
  # CLI itself works without it, so a failure is only a warning.
  marker="$(npm root -g 2>/dev/null)/$PACKAGE/.install-channel" &&
    printf 'github\n' 2>/dev/null >"$marker" ||
    say "Warning: could not write $marker, so \`sokosumi update\` may not know this install came from GitHub." >&2

  bin="$prefix/bin/sokosumi"
  installed="$("$bin" --version)" || fail "\`$bin --version\` failed after the install."
  say ""
  say "Sokosumi CLI $installed is installed in $prefix/bin."

  # The shell runs the first sokosumi on PATH, which may be another install.
  found="$(command -v sokosumi || true)"
  if [ -z "$found" ]; then
    say "\`sokosumi\` is not on your PATH yet. Add $prefix/bin to your PATH and open a new terminal." >&2
    exit 1
  fi
  if [ "$found" != "$bin" ]; then
    say "Note: your shell finds another sokosumi first, at $found." >&2
    say "Put $prefix/bin earlier in your PATH, or remove the older install." >&2
  fi
  say "Next, sign in:"
  say "  sokosumi auth login"
}

main "$@"
