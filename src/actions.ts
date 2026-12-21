import type { Mode } from "./config.js";

/** Everything a feature may ask for. Features return these; only `execute` performs them. */
export type PlannedAction =
  | { type: "comment"; issue: number; body: string }
  | { type: "assign"; issue: number; login: string }
  | { type: "unassign"; issue: number; login: string };

export interface Writer {
  comment(issue: number, body: string): Promise<void>;
  /** Returns the assignees after the call, so we can tell when GitHub silently refused. */
  assign(issue: number, login: string): Promise<string[]>;
  unassign(issue: number, login: string): Promise<void>;
}

export function describe(a: PlannedAction): string {
  switch (a.type) {
    case "comment":
      return `comment on #${a.issue}: ${a.body.split("\n")[0]}`;
    case "assign":
      return `assign @${a.login} to #${a.issue}`;
    case "unassign":
      return `unassign @${a.login} from #${a.issue}`;
  }
}

/**
 * Perform planned actions in order. In shadow mode nothing is written; the plan is reported.
 * Stops at the first failure so a confirmation comment never follows a failed assignment.
 */
export async function execute(
  actions: PlannedAction[],
  mode: Mode,
  writer: Writer,
  report: (lines: string[]) => Promise<void>,
): Promise<void> {
  if (mode === "off" || actions.length === 0) return;
  if (mode === "shadow") {
    await report(actions.map((a) => `would ${describe(a)}`));
    return;
  }
  for (const a of actions) {
    if (a.type === "comment") await writer.comment(a.issue, a.body);
    else if (a.type === "unassign") await writer.unassign(a.issue, a.login);
    else {
      const assignees = await writer.assign(a.issue, a.login);
      if (!assignees.some((l) => l.toLowerCase() === a.login.toLowerCase())) {
        throw new Error(
          `GitHub did not assign @${a.login} to #${a.issue}. On private repos only collaborators can be assigned.`,
        );
      }
    }
  }
  await report(actions.map(describe));
}
