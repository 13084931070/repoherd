import type { getOctokit } from "@actions/github";
import type { Writer } from "./actions.js";

export interface IssueState {
  state: "open" | "closed";
  isPullRequest: boolean;
  assignees: string[];
  labels: string[];
}

/** Read-only queries features may make. Tests use a fake; production uses OctokitGitHub. */
export interface Reader {
  /** Fresh state, not the event payload: another run may have changed it since the event fired. */
  issue(issue: number): Promise<IssueState>;
  /** Numbers of open issues (not PRs) in this repo assigned to `login`. */
  openIssuesAssignedTo(login: string): Promise<number[]>;
}

type Octokit = ReturnType<typeof getOctokit>;

export class OctokitGitHub implements Reader, Writer {
  constructor(
    private octokit: Octokit,
    private owner: string,
    private repo: string,
  ) {}

  private get r() {
    return { owner: this.owner, repo: this.repo };
  }

  /** File text at `ref`, or null if it does not exist. */
  async readFile(path: string, ref: string): Promise<string | null> {
    try {
      const { data } = await this.octokit.rest.repos.getContent({ ...this.r, path, ref });
      if (Array.isArray(data) || data.type !== "file" || !("content" in data)) {
        throw new Error(`${path} on ${ref} is not a file`);
      }
      return Buffer.from(data.content, "base64").toString("utf8");
    } catch (e: any) {
      if (e?.status === 404) return null;
      throw e;
    }
  }

  async issue(issue: number): Promise<IssueState> {
    const { data } = await this.octokit.rest.issues.get({ ...this.r, issue_number: issue });
    return {
      state: data.state === "closed" ? "closed" : "open",
      isPullRequest: Boolean(data.pull_request),
      assignees: (data.assignees ?? []).map((a) => a.login),
      labels: data.labels.map((l) => (typeof l === "string" ? l : (l.name ?? ""))),
    };
  }

  async openIssuesAssignedTo(login: string): Promise<number[]> {
    const items = await this.octokit.paginate(this.octokit.rest.issues.listForRepo, {
      ...this.r,
      assignee: login,
      state: "open",
      per_page: 100,
    });
    return items.filter((i) => !i.pull_request).map((i) => i.number);
  }

  async comment(issue: number, body: string): Promise<void> {
    await this.octokit.rest.issues.createComment({ ...this.r, issue_number: issue, body });
  }

  async assign(issue: number, login: string): Promise<string[]> {
    const { data } = await this.octokit.rest.issues.addAssignees({
      ...this.r,
      issue_number: issue,
      assignees: [login],
    });
    return (data.assignees ?? []).map((a) => a.login);
  }

  async unassign(issue: number, login: string): Promise<void> {
    await this.octokit.rest.issues.removeAssignees({ ...this.r, issue_number: issue, assignees: [login] });
  }
}
