// Every user-facing string lives here, so wording stays consistent and can be translated later.

const list = (nums: number[]) => nums.map((n) => `#${n}`).join(", ");

export const messages = {
  assigned: (user: string) =>
    `@${user}, this issue is now assigned to you. Comment \`/release\` if you can't continue, that's completely fine.`,
  released: (user: string) =>
    `@${user}, you've been unassigned. Thanks for letting us know! Someone else can now comment \`/take\`.`,
  alreadyYours: (user: string) => `@${user}, this issue is already assigned to you.`,
  takenBy: (user: string, assignees: string[]) =>
    `@${user}, this issue is already assigned to ${assignees.map((a) => `@${a}`).join(", ")}. Please pick another open issue.`,
  closed: (user: string) => `@${user}, this issue is closed, so it can't be taken.`,
  isPullRequest: (user: string) => `@${user}, \`/take\` works on issues, not pull requests.`,
  blocked: (user: string, labels: string[]) =>
    `@${user}, issues labelled ${labels.map((l) => `\`${l}\``).join(", ")} can't be claimed with \`/take\`.`,
  limit: (user: string, max: number, held: number[]) =>
    `@${user}, you already have ${held.length} open assigned issue${held.length === 1 ? "" : "s"} here (${list(held)}), and the limit is ${max}. ` +
    `Finish one, or comment \`/release\` on it, then try again.`,
  notAssigned: (user: string) => `@${user}, this issue isn't assigned to you, so there's nothing to release.`,
  bothCommands: (user: string) =>
    `@${user}, that comment has both \`/take\` and \`/release\`. Please post just one.`,

  // Pull request checks
  checksHeading: "### RepoHerd checks",
  checksAllPassed: (user: string) =>
    `@${user}, everything looks good. A maintainer will review your pull request soon. Thank you!`,
  checksSomeFailed: (user: string) =>
    `@${user}, thanks for the pull request! Please fix the items marked ❌ below. ` +
    `This comment updates itself when you push or edit the description.`,
  checksStatusPassed: "All RepoHerd checks passed",
  checksStatusFailed: (failed: string[]) => `Failing: ${failed.join(", ")}`,
  linkedIssueFound: (issues: number[]) => `Closes ${list(issues)}.`,
  linkedIssueMissing: () =>
    "No linked issue. Add `Closes #123` (with the real issue number) to the pull request description.",
};
