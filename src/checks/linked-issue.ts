import { z } from "zod";
import { messages as m } from "../messages.js";
import { defineCheck } from "./types.js";

/** The PR must close at least one issue in this repository (`Closes #123`). */
export const linkedIssue = defineCheck({
  id: "linked_issue",
  title: "Linked issue",
  config: z.strictObject({
    enabled: z.boolean().default(true),
  }),
  async run(pr, _config, reader) {
    const issues = await reader.linkedIssues(pr.number);
    return issues.length > 0
      ? { passed: true, message: m.linkedIssueFound(issues) }
      : { passed: false, message: m.linkedIssueMissing() };
  },
});
