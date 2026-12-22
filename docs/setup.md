# Setup details

The [README](../README.md#install) has the short version. This page explains the one step that needs a GitHub setting.

## Allow pull request checks

RepoHerd checks pull requests using an event called `pull_request_target`. Since December 2026, GitHub blocks that event on public repositories unless you allow it. Without this step, pull request runs fail with "Startup failure".

**Why does GitHub block it?** The event has write access, so it is dangerous in a workflow that runs code from the pull request. RepoHerd never does that. Please don't add a checkout of the pull request to its workflow.

Allow it for RepoHerd's file only, so your other workflows stay protected. Choose one way:

### In the browser

1. Open **Settings → Actions → Policies → New policy**.
2. Set enforcement to **Active**.
3. Target the workflow `.github/workflows/repoherd.yml`.
4. Under **Restrict events**, allow `issue_comment` and `pull_request_target`.

### With the GitHub CLI

You need to be an admin of the repository. Replace `OWNER/REPO` first.

```bash
gh api -X POST repos/OWNER/REPO/actions/policies --input - <<'JSON'
{
  "name": "Allow RepoHerd",
  "enforcement": "active",
  "conditions": { "workflow_path": { "include": [".github/workflows/repoherd.yml"], "exclude": [] } },
  "rules": [
    { "type": "restrict_action_events", "parameters": { "allowed_events": ["issue_comment", "pull_request_target"] } }
  ]
}
JSON
```

## Make the checks required

RepoHerd reports one status, `repoherd/checks`. To block merging until it passes, add it as a required status check in your branch protection rule or ruleset.

If you do that, also set `checks.skip_maintainers: false`. Otherwise pull requests by maintainers never get the status and can't be merged. Draft and bot pull requests don't get it either.
