import type { PlannedAction } from "../actions.js";
import { parseCommands } from "../commands.js";
import type { Config } from "../config.js";
import type { Event } from "../context.js";
import type { Reader } from "../github.js";
import { messages as m } from "../messages.js";

const same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();

/** /take and /release on issues, with a per-person claim limit. */
export async function runClaims(event: Event, config: Config, reader: Reader): Promise<PlannedAction[]> {
  if (!config.claims.enabled || event.kind !== "issue_comment" || event.comment.authorIsBot) return [];

  const commands = parseCommands(event.comment.body);
  if (commands.length === 0) return [];

  const user = event.comment.author;
  const n = event.issueNumber;
  const reply = (body: string): PlannedAction[] => [{ type: "comment", issue: n, body }];

  if (event.isPullRequest) return reply(m.isPullRequest(user));
  if (commands.length > 1) return reply(m.bothCommands(user));

  const issue = await reader.issue(n);
  const mine = issue.assignees.some((a) => same(a, user));

  if (commands[0] === "release") {
    if (!mine) return reply(m.notAssigned(user));
    return [{ type: "unassign", issue: n, login: user }, ...reply(m.released(user))];
  }

  // /take
  if (issue.state === "closed") return reply(m.closed(user));
  if (mine) return reply(m.alreadyYours(user));
  if (issue.assignees.length > 0) return reply(m.takenBy(user, issue.assignees));

  const blocked = issue.labels.filter((l) => config.claims.blocked_labels.some((b) => same(b, l)));
  if (blocked.length > 0) return reply(m.blocked(user, blocked));

  const held = (await reader.openIssuesAssignedTo(user)).filter((i) => i !== n);
  if (held.length >= config.claims.max_per_user) return reply(m.limit(user, config.claims.max_per_user, held));

  return [{ type: "assign", issue: n, login: user }, ...reply(m.assigned(user))];
}
