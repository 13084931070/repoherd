import type { PullRequest } from "./checks/types.js";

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
  | {
      kind: "pull_request";
      owner: string;
      repo: string;
      defaultBranch: string;
      pr: PullRequest;
      isDraft: boolean;
      authorIsBot: boolean;
    }
  | { kind: "unsupported"; owner: string; repo: string; defaultBranch: string; name: string };

const PR_ACTIONS = ["opened", "edited", "synchronize", "reopened", "ready_for_review"];
const MAINTAINER_ROLES = ["OWNER", "MEMBER", "COLLABORATOR"];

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
  // pull_request_target is the one to use: it has a write token and runs the base branch's code.
  const isPrEvent = ctx.eventName === "pull_request_target" || ctx.eventName === "pull_request";
  if (isPrEvent && PR_ACTIONS.includes(p.action) && p.pull_request) {
    const pr = p.pull_request;
    return {
      ...base,
      kind: "pull_request",
      isDraft: Boolean(pr.draft),
      authorIsBot: pr.user?.type === "Bot",
      pr: {
        number: pr.number,
        title: String(pr.title ?? ""),
        body: String(pr.body ?? ""),
        author: String(pr.user?.login ?? ""),
        authorIsMaintainer: MAINTAINER_ROLES.includes(pr.author_association),
        headSha: String(pr.head?.sha ?? ""),
        changedLines: Number(pr.additions ?? 0) + Number(pr.deletions ?? 0),
      },
    };
  }
  return { ...base, kind: "unsupported", name: `${ctx.eventName}${p.action ? `.${p.action}` : ""}` };
}
