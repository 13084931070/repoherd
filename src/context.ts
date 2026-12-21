/** The parts of a GitHub event that features need. Built once from the raw payload. */
export type Event =
  | {
      kind: "issue_comment";
      owner: string;
      repo: string;
      defaultBranch: string;
      issueNumber: number;
      isPullRequest: boolean;
      comment: { body: string; author: string; authorIsBot: boolean };
    }
  | { kind: "unsupported"; owner: string; repo: string; defaultBranch: string; name: string };

/** Minimal shape of `@actions/github`'s context that we read. */
export interface RawContext {
  eventName: string;
  repo: { owner: string; repo: string };
  payload: Record<string, any>;
}

export function toEvent(ctx: RawContext): Event {
  const base = {
    owner: ctx.repo.owner,
    repo: ctx.repo.repo,
    defaultBranch: String(ctx.payload.repository?.default_branch ?? "main"),
  };
  const p = ctx.payload;
  // Only new comments: re-running commands when someone edits an old comment would surprise people.
  if (ctx.eventName === "issue_comment" && p.action === "created" && p.issue && p.comment) {
    return {
      ...base,
      kind: "issue_comment",
      issueNumber: p.issue.number,
      isPullRequest: Boolean(p.issue.pull_request),
      comment: {
        body: String(p.comment.body ?? ""),
        author: String(p.comment.user?.login ?? ""),
        authorIsBot: p.comment.user?.type === "Bot",
      },
    };
  }
  return { ...base, kind: "unsupported", name: `${ctx.eventName}${p.action ? `.${p.action}` : ""}` };
}
