import { describe, expect, it } from "vitest";
import { parseConfig } from "../src/config.js";
import type { Event } from "../src/context.js";
import { runClaims } from "../src/features/claims.js";
import type { IssueState, Reader } from "../src/github.js";
import { fakeReader } from "./fakes.js";

const config = parseConfig("claims:\n  max_per_user: 2\n  blocked_labels: [maintainers-only]");

function event(body: string, opts: { author?: string; isPullRequest?: boolean; bot?: boolean } = {}): Event {
  return {
    kind: "issue_comment",
    owner: "o",
    repo: "r",
    defaultBranch: "main",
    issueNumber: 7,
    isPullRequest: opts.isPullRequest ?? false,
    comment: { body, author: opts.author ?? "alice", authorIsBot: opts.bot ?? false },
  };
}

function reader(issue: Partial<IssueState> = {}, held: number[] = []): Reader {
  return fakeReader({
    issue: async () => ({ state: "open", isPullRequest: false, assignees: [], labels: [], ...issue }),
    openIssuesAssignedTo: async () => held,
  });
}

const types = (actions: { type: string }[]) => actions.map((a) => a.type);
const firstComment = (actions: any[]) => actions.find((a) => a.type === "comment")?.body as string;

describe("claims", () => {
  it("assigns on /take, then confirms", async () => {
    const actions = await runClaims(event("/take"), config, reader());
    expect(actions[0]).toEqual({ type: "assign", issue: 7, login: "alice" });
    expect(types(actions)).toEqual(["assign", "comment"]);
    expect(firstComment(actions)).toContain("now assigned to you");
  });

  it("unassigns on /release when the user holds it", async () => {
    const actions = await runClaims(event("/release"), config, reader({ assignees: ["Alice"] }));
    expect(types(actions)).toEqual(["unassign", "comment"]);
  });

  it("refuses /release when the user does not hold it", async () => {
    const actions = await runClaims(event("/release"), config, reader({ assignees: ["bob"] }));
    expect(types(actions)).toEqual(["comment"]);
    expect(firstComment(actions)).toContain("isn't assigned to you");
  });

  it("refuses an issue someone else holds", async () => {
    const actions = await runClaims(event("/take"), config, reader({ assignees: ["bob"] }));
    expect(types(actions)).toEqual(["comment"]);
    expect(firstComment(actions)).toContain("@bob");
  });

  it("says so when the user already holds it", async () => {
    const actions = await runClaims(event("/take"), config, reader({ assignees: ["alice"] }));
    expect(firstComment(actions)).toContain("already assigned to you");
  });

  it("refuses closed issues", async () => {
    const actions = await runClaims(event("/take"), config, reader({ state: "closed" }));
    expect(firstComment(actions)).toContain("closed");
  });

  it("refuses blocked labels, case-insensitively", async () => {
    const actions = await runClaims(event("/take"), config, reader({ labels: ["Maintainers-Only"] }));
    expect(types(actions)).toEqual(["comment"]);
    expect(firstComment(actions)).toContain("can't be claimed");
  });

  it("enforces the per-person limit, not counting this issue", async () => {
    const atLimit = await runClaims(event("/take"), config, reader({}, [1, 2]));
    expect(types(atLimit)).toEqual(["comment"]);
    expect(firstComment(atLimit)).toContain("#1, #2");

    const underLimit = await runClaims(event("/take"), config, reader({}, [1, 7]));
    expect(types(underLimit)).toEqual(["assign", "comment"]);
  });

  it("answers commands on pull requests with a pointer", async () => {
    const actions = await runClaims(event("/take", { isPullRequest: true }), config, reader());
    expect(firstComment(actions)).toContain("not pull requests");
  });

  it("refuses a comment with both commands", async () => {
    const actions = await runClaims(event("/take\n/release"), config, reader());
    expect(firstComment(actions)).toContain("both");
  });

  it("ignores bots, comments without commands, and a disabled feature", async () => {
    expect(await runClaims(event("/take", { bot: true }), config, reader())).toEqual([]);
    expect(await runClaims(event("can I take this?"), config, reader())).toEqual([]);
    const off = parseConfig("claims:\n  enabled: false");
    expect(await runClaims(event("/take"), off, reader())).toEqual([]);
  });
});
