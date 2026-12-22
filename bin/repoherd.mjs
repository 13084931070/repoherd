#!/usr/bin/env node
// RepoHerd on your own machine. Plain JavaScript with no dependencies, so npx can run it directly.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

const USAGE = `Usage:

  repoherd init
      Adds RepoHerd to the repository you are in: a workflow file and a config file.
      Existing files are never changed.

  repoherd review <pull request number> [remote]
      Opens a pull request in its own folder (a git worktree), next to your repository.
      Your current branch and unsaved work stay untouched. The default remote is "origin".`;

// The README shows the same workflow; a test keeps the two equal.
const WORKFLOW = `name: repoherd
on:
  issue_comment:
    types: [created]
  pull_request_target:
    types: [opened, edited, synchronize, reopened, ready_for_review]

permissions:
  contents: read
  issues: write
  pull-requests: write
  statuses: write

concurrency:
  group: repoherd-\${{ github.event.issue.number || github.event.pull_request.number }}
  cancel-in-progress: false

jobs:
  repoherd:
    runs-on: ubuntu-latest
    steps:
      - uses: Viranshul-P/repoherd@v0
`;

const CONFIG = `# RepoHerd settings. All options: https://github.com/Viranshul-P/repoherd/blob/main/docs/configuration.md

# shadow: only report what RepoHerd would do. Change it to "active" when you're happy with the reports.
mode: shadow
`;

// Hooks are off: your own post-checkout hook (say, one that runs "npm install") would run the pull request's code.
const git = (...args) =>
  execFileSync("git", ["-c", "core.hooksPath=/dev/null", ...args], {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  }).trim();

function init() {
  const root = git("rev-parse", "--show-toplevel");
  for (const [path, text] of [
    [".github/workflows/repoherd.yml", WORKFLOW],
    [".github/repoherd.yml", CONFIG],
  ]) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    try {
      writeFileSync(join(root, path), text, { flag: "wx" }); // wx: fail if the file exists
      console.log(`Created ${path}`);
    } catch (e) {
      if (e.code !== "EEXIST") throw e;
      console.log(`Kept your existing ${path}`);
    }
  }
  console.log(`
Next steps:
  1. Commit both files to your default branch and push.
  2. Public repository? Allow pull request checks (one setting):
     https://github.com/Viranshul-P/repoherd/blob/main/docs/setup.md#allow-pull-request-checks
  3. Comment /take on an issue, then open the workflow run to see what RepoHerd would do.
  4. Happy with it? Set "mode: active" in .github/repoherd.yml.`);
}

function review(pr, remote) {
  const folder = `${git("rev-parse", "--show-toplevel")}-pr-${pr}`;
  if (existsSync(folder)) {
    throw new Error(`${folder} already exists. Remove it first: git worktree remove "${folder}"`);
  }
  git("fetch", "--", remote, `refs/pull/${pr}/head`);
  git("worktree", "add", "--detach", folder, "FETCH_HEAD");
  console.log(`Pull request #${pr} is ready in:
  ${folder}

None of its code has been run. Read the changes before you install or test anything.
When you're done: git worktree remove "${folder}"`);
}

const [command, ...args] = process.argv.slice(2);
const isInit = command === "init" && args.length === 0;
const isReview = command === "review" && /^[1-9]\d*$/.test(args[0] ?? "") && args.length <= 2;
if (!isInit && !isReview) {
  console.error(USAGE);
  process.exit(1);
}
try {
  if (isInit) init();
  else review(args[0], args[1] ?? "origin");
} catch (e) {
  console.error(`repoherd: ${e.stderr?.trim() || e.message}`);
  process.exit(1);
}
