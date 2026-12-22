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
    expect(toEvent({ eventName: "push", repo, payload: payload({}) })).toMatchObject({
      kind: "unsupported",
      name: "push",
    });
  });

  it("maps a pull_request_target event", () => {
    const e = toEvent({
      eventName: "pull_request_target",
      repo,
      payload: payload({
        action: "synchronize",
        pull_request: {
          number: 9,
          title: "Fix",
          body: null,
          draft: true,
          author_association: "FIRST_TIME_CONTRIBUTOR",
          user: { login: "bob", type: "User" },
          head: { sha: "deadbeef" },
          additions: 12,
          deletions: 3,
        },
      }),
    });
    expect(e).toEqual({
      kind: "pull_request",
      owner: "o",
      repo: "r",
      defaultBranch: "trunk",
      isDraft: true,
      authorIsBot: false,
      pr: {
        number: 9,
        title: "Fix",
        body: "",
        author: "bob",
        authorIsMaintainer: false,
        headSha: "deadbeef",
        changedLines: 15,
      },
    });
  });

  it("treats owners, members and collaborators as maintainers, and ignores closed PRs", () => {
    const pr = (association: string, action = "opened") =>
      toEvent({
        eventName: "pull_request_target",
        repo,
        payload: payload({ action, pull_request: { number: 1, author_association: association, user: {}, head: {} } }),
      });
    for (const role of ["OWNER", "MEMBER", "COLLABORATOR"]) {
      expect(pr(role)).toMatchObject({ pr: { authorIsMaintainer: true } });
    }
    expect(pr("CONTRIBUTOR")).toMatchObject({ pr: { authorIsMaintainer: false } });
    expect(pr("OWNER", "closed")).toMatchObject({ kind: "unsupported" });
  });
});
