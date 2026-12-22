import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const cli = resolve("bin/repoherd.mjs");
const tmp = mkdtempSync(join(tmpdir(), "repoherd-"));
const remote = join(tmp, "remote");
const local = join(tmp, "local");

const git = (cwd: string, ...args: string[]) =>
  execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.com", ...args], { cwd, stdio: "pipe" });
const run = (...args: string[]) => spawnSync(process.execPath, [cli, ...args], { cwd: local, encoding: "utf8" });

// A real local "GitHub" with pull request 7, and a maintainer whose repository has a post-checkout hook.
beforeAll(() => {
  mkdirSync(remote);
  git(remote, "init", "-b", "main");
  writeFileSync(join(remote, "file.txt"), "main");
  git(remote, "add", ".");
  git(remote, "commit", "-m", "main");
  git(remote, "checkout", "--detach");
  writeFileSync(join(remote, "file.txt"), "from the PR");
  git(remote, "add", ".");
  git(remote, "commit", "-m", "pr");
  git(remote, "update-ref", "refs/pull/7/head", "HEAD");
  git(remote, "checkout", "--force", "main");
  git(tmp, "clone", remote, "local");
  writeFileSync(join(local, ".git/hooks/post-checkout"), "#!/bin/sh\ntouch hook-ran\n", { mode: 0o755 });
});
afterAll(() => rmSync(tmp, { recursive: true, force: true }));

describe("repoherd review", () => {
  it("opens the pull request in its own folder, runs no hooks and leaves your work alone", () => {
    writeFileSync(join(local, "file.txt"), "my unsaved work");
    const result = run("review", "7");
    expect(result.stderr).toBe("");
    expect(result.status).toBe(0);
    expect(readFileSync(`${local}-pr-7/file.txt`, "utf8")).toBe("from the PR");
    expect(readFileSync(join(local, "file.txt"), "utf8")).toBe("my unsaved work");
    expect(existsSync(`${local}-pr-7/hook-ran`)).toBe(false);
  });

  it("refuses when the folder already exists", () => {
    mkdirSync(`${local}-pr-8`);
    const result = run("review", "8");
    expect(result.status).toBe(1);
    expect(result.stderr).toContain("already exists");
  });

  it("explains a pull request that does not exist", () => {
    const result = run("review", "999");
    expect(result.status).toBe(1);
    expect(result.stderr).toContain("refs/pull/999/head");
    expect(existsSync(`${local}-pr-999`)).toBe(false);
  });

  it("shows the usage for anything it doesn't understand", () => {
    for (const args of [[], ["review"], ["review", "0"], ["review", "--force"], ["review", "7", "origin", "x"]]) {
      const result = run(...args);
      expect(result.status).toBe(1);
      expect(result.stderr).toContain("Usage:");
    }
  });
});
