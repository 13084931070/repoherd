import type { PlannedAction } from "../actions.js";
import { CHECKS } from "../checks/index.js";
import type { Check, CheckResult } from "../checks/types.js";
import type { Config } from "../config.js";
import type { Event } from "../context.js";
import type { Reader } from "../github.js";
import { messages as m } from "../messages.js";

/** Hidden marker that lets RepoHerd find and update its own summary comment. */
export const CHECKS_MARKER = "<!-- repoherd:checks -->";
export const STATUS_CONTEXT = "repoherd/checks";

type Ran = { check: Check<any>; result: CheckResult };

/** Run every enabled check on a pull request, then report: one commit status and one summary comment. */
export async function runChecks(event: Event, config: Config, reader: Reader): Promise<PlannedAction[]> {
  if (event.kind !== "pull_request" || !config.checks.enabled) return [];
  if (event.isDraft || event.authorIsBot) return [];
  const { pr } = event;
  if (config.checks.skip_maintainers && pr.authorIsMaintainer) return [];

  const ran: Ran[] = [];
  for (const check of CHECKS) {
    // Per-check keys are added to the schema from CHECKS at runtime, so TypeScript can't see them.
    const checkConfig = (config.checks as Record<string, unknown>)[check.id] as { enabled: boolean };
    if (checkConfig.enabled) ran.push({ check, result: await check.run(pr, checkConfig, reader) });
  }
  if (ran.length === 0) return [];

  const failed = ran.filter((r) => !r.result.passed).map((r) => r.check.title);
  const actions: PlannedAction[] = [
    {
      type: "status",
      sha: pr.headSha,
      state: failed.length ? "failure" : "success",
      description: failed.length ? m.checksStatusFailed(failed) : m.checksStatusPassed,
      context: STATUS_CONTEXT,
    },
  ];

  // Comment only when something needs fixing, or to update an earlier comment once it's fixed.
  const commentId = await reader.findBotComment(pr.number, CHECKS_MARKER);
  if (failed.length || commentId !== null) {
    actions.push({ type: "upsertComment", issue: pr.number, commentId, body: renderSummary(pr.author, ran) });
  }
  return actions;
}

export function renderSummary(author: string, ran: Ran[]): string {
  const allPassed = ran.every((r) => r.result.passed);
  const rows = ran.map((r) => `| ${r.result.passed ? "✅" : "❌"} | ${r.check.title} | ${r.result.message} |`);
  return [
    m.checksHeading,
    "",
    allPassed ? m.checksAllPassed(author) : m.checksSomeFailed(author),
    "",
    "| | Check | Result |",
    "|---|---|---|",
    ...rows,
    "",
    CHECKS_MARKER,
  ].join("\n");
}
