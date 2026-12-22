#!/usr/bin/env node
// RepoHerd on your own machine. Plain JavaScript with no dependencies, so npx can run it directly.
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";

const USAGE = `Usage: repoherd review <pull request number> [remote]

Opens a pull request in its own folder (a git worktree), next to your repository.
Your current branch and unsaved work stay untouched. The default remote is "origin".`;

// Hooks are off: your own post-checkout hook (say, one that runs "npm install") would run the pull request's code.
const git = (...args) =>
  execFileSync("git", ["-c", "core.hooksPath=/dev/null", ...args], {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  }).trim();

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

const [command, pr, remote = "origin", ...extra] = process.argv.slice(2);
if (command !== "review" || !/^[1-9]\d*$/.test(pr ?? "") || extra.length > 0) {
  console.error(USAGE);
  process.exit(1);
}
try {
  review(pr, remote);
} catch (e) {
  console.error(`repoherd: ${e.stderr?.trim() || e.message}`);
  process.exit(1);
}
