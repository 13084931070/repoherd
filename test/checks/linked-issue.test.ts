// Template for testing a single check: call check.run() directly with a fake PR and Reader.
import { describe, expect, it } from "vitest";
import { linkedIssue } from "../../src/checks/linked-issue.js";
import { fakePr, fakeReader } from "../fakes.js";

const on = { enabled: true };

describe("linked_issue check", () => {
  it("passes and names the issues the PR closes", async () => {
    const result = await linkedIssue.run(fakePr(), on, fakeReader({ linkedIssues: async () => [7, 9] }));
    expect(result).toEqual({ passed: true, message: "Closes #7, #9." });
  });

  it("fails with instructions when nothing is linked", async () => {
    const result = await linkedIssue.run(fakePr(), on, fakeReader());
    expect(result.passed).toBe(false);
    expect(result.message).toContain("Closes #123");
  });
});
