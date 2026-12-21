import { describe, expect, it } from "vitest";
import { parseConfig } from "../src/config.js";
import { CHECKS_MARKER, runChecks } from "../src/features/checks.js";
import { fakeReader, prEvent } from "./fakes.js";

const config = parseConfig("mode: active");
const linked = fakeReader({ linkedIssues: async () => [7] });
const unlinked = fakeReader({ linkedIssues: async () => [] });

const byType = (actions: any[], type: string) => actions.find((a) => a.type === type);

describe("runChecks", () => {
  it("sets a failing status and posts a summary when a check fails", async () => {
    const actions = await runChecks(prEvent(), config, unlinked);
    expect(byType(actions, "status")).toMatchObject({
      state: "failure",
      sha: "abc1234def",
      context: "repoherd/checks",
      description: "Failing: Linked issue",
    });
    const comment = byType(actions, "upsertComment");
    expect(comment).toMatchObject({ issue: 42, commentId: null });
    expect(comment.body).toContain("❌ | Linked issue");
    expect(comment.body).toContain(CHECKS_MARKER);
  });

  it("passes quietly: status only, no new comment", async () => {
    const actions = await runChecks(prEvent(), config, linked);
    expect(actions.map((a) => a.type)).toEqual(["status"]);
    expect(byType(actions, "status").state).toBe("success");
  });

  it("updates its earlier comment once everything passes", async () => {
    const reader = fakeReader({ linkedIssues: async () => [7], findBotComment: async () => 999 });
    const comment = byType(await runChecks(prEvent(), config, reader), "upsertComment");
    expect(comment.commentId).toBe(999);
    expect(comment.body).toContain("everything looks good");
  });

  it("skips drafts, bots and (by default) maintainers", async () => {
    expect(await runChecks(prEvent({}, { isDraft: true }), config, unlinked)).toEqual([]);
    expect(await runChecks(prEvent({}, { authorIsBot: true }), config, unlinked)).toEqual([]);
    expect(await runChecks(prEvent({ authorIsMaintainer: true }), config, unlinked)).toEqual([]);

    const strict = parseConfig("checks:\n  skip_maintainers: false");
    expect(await runChecks(prEvent({ authorIsMaintainer: true }), strict, unlinked)).not.toEqual([]);
  });

  it("does nothing when checks, or every single check, are disabled", async () => {
    expect(await runChecks(prEvent(), parseConfig("checks:\n  enabled: false"), unlinked)).toEqual([]);
    const noneOn = parseConfig("checks:\n  linked_issue:\n    enabled: false");
    expect(await runChecks(prEvent(), noneOn, unlinked)).toEqual([]);
  });
});
