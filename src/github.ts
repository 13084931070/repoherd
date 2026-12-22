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
  /** Issues in this repo that the PR will close (`Closes #12`, or linked in the sidebar). */
  linkedIssues(pr: number): Promise<number[]>;
  /** Id of RepoHerd's own earlier comment containing `marker`, or null. */
  findBotComment(issue: number, marker: string): Promise<number | null>;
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

  async linkedIssues(pr: number): Promise<number[]> {
    // GraphQL knows every closing reference GitHub recognises, including sidebar links.
    const data: any = await this.octokit.graphql(
      `query($owner: String!, $repo: String!, $pr: Int!) {
        repository(owner: $owner, name: $repo) {
          pullRequest(number: $pr) {
            closingIssuesReferences(first: 25) { nodes { number repository { nameWithOwner } } }
          }
        }
      }`,
      { owner: this.owner, repo: this.repo, pr },
    );
    const nodes: any[] = data.repository?.pullRequest?.closingIssuesReferences?.nodes ?? [];
    const here = `${this.owner}/${this.repo}`.toLowerCase();
    return nodes.filter((n) => n.repository.nameWithOwner.toLowerCase() === here).map((n) => n.number);
  }

  async findBotComment(issue: number, marker: string): Promise<number | null> {
    const comments = await this.octokit.paginate(this.octokit.rest.issues.listComments, {
      ...this.r,
      issue_number: issue,
      per_page: 100,
    });
    // Only a bot's comment: anyone could paste the marker into their own comment.
    const found = comments.find((c) => c.user?.type === "Bot" && c.body?.includes(marker));
    return found ? found.id : null;
  }

  async comment(issue: number, body: string): Promise<void> {
    await this.octokit.rest.issues.createComment({ ...this.r, issue_number: issue, body });
  }

  async updateComment(id: number, body: string): Promise<void> {
    await this.octokit.rest.issues.updateComment({ ...this.r, comment_id: id, body });
  }

  async setStatus(sha: string, state: "success" | "failure", description: string, context: string): Promise<void> {
    await this.octokit.rest.repos.createCommitStatus({
      ...this.r,
      sha,
      state,
      context,
      description: description.slice(0, 140), // GitHub's limit
    });
  }

  async addLabel(issue: number, label: string): Promise<void> {
    await this.octokit.rest.issues.addLabels({ ...this.r, issue_number: issue, labels: [label] });
  }

  async removeLabel(issue: number, label: string): Promise<void> {
    try {
      await this.octokit.rest.issues.removeLabel({ ...this.r, issue_number: issue, name: label });
    } catch (e: any) {
      if (e?.status !== 404) throw e; // someone already removed it
    }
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
