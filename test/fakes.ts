// Shared test helpers. Use these in new tests instead of building fakes by hand.
import type { PullRequest } from "../src/checks/types.js";
import type { Event } from "../src/context.js";
import type { IssueState, Reader } from "../src/github.js";

/** A Reader with harmless defaults. Override only what your test cares about. */
export function fakeReader(overrides: Partial<Reader> = {}): Reader {
  const openIssue: IssueState = { state: "open", isPullRequest: false, assignees: [], labels: [] };
  return {
    issue: async () => openIssue,
    openIssuesAssignedTo: async () => [],
    linkedIssues: async () => [],
    findBotComment: async () => null,
    ...overrides,
  };
}

export function fakePr(overrides: Partial<PullRequest> = {}): PullRequest {
  return {
    number: 42,
    title: "Fix the thing",
    body: "Closes #7",
    author: "alice",
    authorIsMaintainer: false,
    headSha: "abc1234def",
    changedLines: 10,
    ...overrides,
  };
}

export function prEvent(pr: Partial<PullRequest> = {}, opts: { isDraft?: boolean; authorIsBot?: boolean } = {}): Event {
  return {
    kind: "pull_request",
    owner: "o",
    repo: "r",
    defaultBranch: "main",
    pr: fakePr(pr),
    isDraft: opts.isDraft ?? false,
    authorIsBot: opts.authorIsBot ?? false,
  };
}
