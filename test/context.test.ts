import { describe, expect, it } from "vitest";
import { toEvent } from "../src/context.js";

const repo = { owner: "o", repo: "r" };
const payload = (extra: object) => ({ repository: { default_branch: "trunk" }, ...extra });

describe("toEvent", () => {
  it("maps a new issue comment", () => {
    const e = toEvent({
      eventName: "issue_comment",
      repo,
      payload: payload({
        action: "created",
        issue: { number: 5 },
        comment: { body: "/take", user: { login: "alice", type: "User" } },
      }),
    });
    expect(e).toEqual({
      kind: "issue_comment",
      owner: "o",
      repo: "r",
      defaultBranch: "trunk",
      issueNumber: 5,
      isPullRequest: false,
      comment: { body: "/take", author: "alice", authorIsBot: false },
    });
  });

  it("flags bots and pull request comments", () => {
    const e = toEvent({
      eventName: "issue_comment",
      repo,
      payload: payload({
        action: "created",
        issue: { number: 5, pull_request: {} },
        comment: { body: "x", user: { login: "dependabot[bot]", type: "Bot" } },
      }),
    });
    expect(e.kind === "issue_comment" && e.isPullRequest && e.comment.authorIsBot).toBe(true);
  });

  it("ignores edited comments and other events", () => {
    const edited = toEvent({
      eventName: "issue_comment",
      repo,
      payload: payload({ action: "edited", issue: { number: 5 }, comment: { body: "/take" } }),
    });
    expect(edited).toMatchObject({ kind: "unsupported", name: "issue_comment.edited" });
    expect(toEvent({ eventName: "push", repo, payload: payload({}) })).toMatchObject({ kind: "unsupported", name: "push" });
  });
});
