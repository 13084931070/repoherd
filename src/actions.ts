import type { Mode } from "./config.js";

/** Everything a feature may ask for. Features return these; only `execute` performs them. */
export type PlannedAction =
  | { type: "comment"; issue: number; body: string }
  /** Edit RepoHerd's earlier comment if `commentId` is set, otherwise post a new one. */
  | { type: "upsertComment"; issue: number; commentId: number | null; body: string }
  | { type: "assign"; issue: number; login: string }
  | { type: "unassign"; issue: number; login: string }
  | { type: "addLabel"; issue: number; label: string }
  | { type: "removeLabel"; issue: number; label: string }
  | { type: "status"; sha: string; state: "success" | "failure"; description: string; context: string };

export interface Writer {
  comment(issue: number, body: string): Promise<void>;
  updateComment(id: number, body: string): Promise<void>;
  /** Returns the assignees after the call, so we can tell when GitHub silently refused. */
  assign(issue: number, login: string): Promise<string[]>;
  unassign(issue: number, login: string): Promise<void>;
  /** Creates the label in the repository if it does not exist yet. */
  addLabel(issue: number, label: string): Promise<void>;
  removeLabel(issue: number, label: string): Promise<void>;
  setStatus(sha: string, state: "success" | "failure", description: string, context: string): Promise<void>;
}

const firstLine = (s: string) => s.split("\n").find((l) => l.trim()) ?? "";

export function describe(a: PlannedAction): string {
  switch (a.type) {
    case "comment":
      return `comment on #${a.issue}: ${firstLine(a.body)}`;
    case "upsertComment":
      return `${a.commentId ? "update the summary comment" : "post a summary comment"} on #${a.issue}: ${firstLine(a.body)}`;
    case "assign":
      return `assign @${a.login} to #${a.issue}`;
    case "unassign":
      return `unassign @${a.login} from #${a.issue}`;
    case "addLabel":
      return `add label "${a.label}" to #${a.issue}`;
    case "removeLabel":
      return `remove label "${a.label}" from #${a.issue}`;
    case "status":
      return `set status ${a.context} = ${a.state} on ${a.sha.slice(0, 7)}: ${a.description}`;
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
    switch (a.type) {
      case "comment":
        await writer.comment(a.issue, a.body);
        break;
      case "upsertComment":
        if (a.commentId) await writer.updateComment(a.commentId, a.body);
        else await writer.comment(a.issue, a.body);
        break;
      case "unassign":
        await writer.unassign(a.issue, a.login);
        break;
      case "addLabel":
        await writer.addLabel(a.issue, a.label);
        break;
      case "removeLabel":
        await writer.removeLabel(a.issue, a.label);
        break;
      case "status":
        await writer.setStatus(a.sha, a.state, a.description, a.context);
        break;
      case "assign": {
        const assignees = await writer.assign(a.issue, a.login);
        if (!assignees.some((l) => l.toLowerCase() === a.login.toLowerCase())) {
          throw new Error(
            `GitHub did not assign @${a.login} to #${a.issue}. On private repos only collaborators can be assigned.`,
          );
        }
      }
    }
  }
  await report(actions.map(describe));
}
