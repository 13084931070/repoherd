import { describe, expect, it } from "vitest";
import { parseConfig } from "../src/config.js";
import { runPrSize, sizeLabel } from "../src/features/pr-size.js";
import { fakeReader, prEvent } from "./fakes.js";

const on = parseConfig("pr_size:\n  enabled: true");
const withLabels = (...labels: string[]) =>
  fakeReader({ issue: async () => ({ state: "open", isPullRequest: true, assignees: [], labels }) });

describe("sizeLabel", () => {
  it("switches exactly after 50 and 250 changed lines", () => {
    expect([0, 50, 51, 250, 251].map(sizeLabel)).toEqual(["size: S", "size: S", "size: M", "size: M", "size: L"]);
  });
});

describe("runPrSize", () => {
  it("labels a new pull request", async () => {
    expect(await runPrSize(prEvent({ changedLines: 10 }), on, withLabels("bug"))).toEqual([
      { type: "addLabel", issue: 42, label: "size: S" },
    ]);
  });

  it("replaces the old size label when the pull request grows", async () => {
    expect(await runPrSize(prEvent({ changedLines: 900 }), on, withLabels("size: S", "bug"))).toEqual([
      { type: "removeLabel", issue: 42, label: "size: S" },
      { type: "addLabel", issue: 42, label: "size: L" },
    ]);
  });

  it("does nothing when the label is already right", async () => {
    expect(await runPrSize(prEvent({ changedLines: 10 }), on, withLabels("size: S"))).toEqual([]);
  });

  it("is off by default and ignores bots", async () => {
    expect(await runPrSize(prEvent(), parseConfig(null), withLabels())).toEqual([]);
    expect(await runPrSize(prEvent({}, { authorIsBot: true }), on, withLabels())).toEqual([]);
  });
});
