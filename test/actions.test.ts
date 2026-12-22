import { describe, expect, it } from "vitest";
import { execute, type PlannedAction, type Writer } from "../src/actions.js";

function recorder(assignWorks = true) {
  const calls: string[] = [];
  const writer: Writer = {
    comment: async (i, b) => void calls.push(`comment ${i} ${b}`),
    updateComment: async (id, b) => void calls.push(`update ${id} ${b}`),
    setStatus: async (sha, state) => void calls.push(`status ${sha} ${state}`),
    addLabel: async (i, l) => void calls.push(`label ${i} ${l}`),
    removeLabel: async (i, l) => void calls.push(`unlabel ${i} ${l}`),
    assign: async (i, l) => (calls.push(`assign ${i} ${l}`), assignWorks ? [l] : []),
    unassign: async (i, l) => void calls.push(`unassign ${i} ${l}`),
  };
  const reports: string[][] = [];
  return { calls, writer, reports, report: async (lines: string[]) => void reports.push(lines) };
}

const plan: PlannedAction[] = [
  { type: "assign", issue: 3, login: "alice" },
  { type: "comment", issue: 3, body: "done" },
];

describe("execute", () => {
  it("writes nothing in shadow mode and reports the plan", async () => {
    const r = recorder();
    await execute(plan, "shadow", r.writer, r.report);
    expect(r.calls).toEqual([]);
    expect(r.reports[0]).toEqual(["would assign @alice to #3", "would comment on #3: done"]);
  });

  it("writes nothing when off", async () => {
    const r = recorder();
    await execute(plan, "off", r.writer, r.report);
    expect(r.calls).toEqual([]);
    expect(r.reports).toEqual([]);
  });

  it("performs actions in order when active", async () => {
    const r = recorder();
    await execute(plan, "active", r.writer, r.report);
    expect(r.calls).toEqual(["assign 3 alice", "comment 3 done"]);
  });

  it("stops before the confirmation when GitHub refuses the assignment", async () => {
    const r = recorder(false);
    await expect(execute(plan, "active", r.writer, r.report)).rejects.toThrow(/did not assign/);
    expect(r.calls).toEqual(["assign 3 alice"]);
  });

  it("adds and removes labels", async () => {
    const r = recorder();
    await execute(
      [
        { type: "removeLabel", issue: 5, label: "size: S" },
        { type: "addLabel", issue: 5, label: "size: L" },
      ],
      "active",
      r.writer,
      r.report,
    );
    expect(r.calls).toEqual(["unlabel 5 size: S", "label 5 size: L"]);
    expect(r.reports[0]).toEqual(['remove label "size: S" from #5', 'add label "size: L" to #5']);
  });

  it("updates an existing comment, posts a new one otherwise, and sets statuses", async () => {
    const r = recorder();
    await execute(
      [
        { type: "upsertComment", issue: 5, commentId: 77, body: "edit" },
        { type: "upsertComment", issue: 5, commentId: null, body: "new" },
        { type: "status", sha: "abc", state: "failure", description: "d", context: "c" },
      ],
      "active",
      r.writer,
      r.report,
    );
    expect(r.calls).toEqual(["update 77 edit", "comment 5 new", "status abc failure"]);
  });
});
