# Frequently asked questions

These are the questions maintainers ask most often before installing RepoHerd. For the short setup steps, see [Install](../README.md#install).

## Is `pull_request_target` safe here?

Yes. RepoHerd never checks out or runs code from a pull request. It reads its configuration only from the default branch, and treats the text of issues, pull requests and comments as data, not instructions. The [security policy](../SECURITY.md) lists the design rules, and [Setup details](setup.md#allow-pull-request-checks) explains why the event needs one GitHub setting.

Do not add a step that checks out the pull request to RepoHerd's workflow. The event has write access, so running pull request code with it would be unsafe.

## Why didn't RepoHerd reply to my comment?

RepoHerd only acts on new issue comments. Check these:

- **It is in shadow mode.** The default is `mode: shadow`, which only reports what it would do in the workflow run summary. To make changes, set `mode: active` in `.github/repoherd.yml` on the default branch. See [Install](../README.md#install).
- **The comment was edited.** The workflow reacts to new comments (`types: [created]`), not to edits.
- **The command was not alone on its line.** `/take` and `/release` only count when they are alone on a line. See [Issue claims](configuration.md#issue-claims-claims).
- **The comment came from a bot.** RepoHerd ignores bots to avoid loops. See the [safety rules](../AGENTS.md#rules-these-keep-repoherd-safe-reviewers-will-reject-prs-that-break-them).
- **The workflow is missing a trigger.** It needs an `issue_comment` trigger with `types: [created]`. See the sample workflow in [Install](../README.md#install).

## How do I make `repoherd/checks` required?

Add `repoherd/checks` as a required status check. You can use a ruleset or a branch protection rule.

**Ruleset**

1. Open **Settings → Rules → Rulesets**.
2. Choose **New ruleset → New branch ruleset**.
3. Give it a name, set **Enforcement status** to **Active**, and target your default branch.
4. Under **Branch rules**, turn on **Require status checks to pass**.
5. Search for `repoherd/checks` and add it.
6. Save the ruleset.

**Branch protection**

1. Open **Settings → Branches**.
2. Add or edit the protection rule for your default branch.
3. Turn on **Require status checks to pass before merging**.
4. Search for `repoherd/checks` and add it.
5. Save the rule.

If the check does not appear in the search yet, run RepoHerd once on a pull request first. When you require the check, also set `checks.skip_maintainers: false` in `.github/repoherd.yml`. Otherwise pull requests from maintainers never get the status and cannot be merged. Draft and bot pull requests do not get the check either. See [Make the checks required](setup.md#make-the-checks-required).

## How do I turn one feature off?

All options live in `.github/repoherd.yml` on your default branch. Use one of these:

```yaml
# Stop all of RepoHerd.
mode: off
```

```yaml
# Stop issue claims only.
claims:
  enabled: false
```

```yaml
# Stop all pull request checks.
checks:
  enabled: false
```

```yaml
# Stop one check.
checks:
  linked_issue:
    enabled: false

# Stop size labels.
pr_size:
  enabled: false
```

The key in `checks.<name>` is the check's name. [Configuration](configuration.md) lists every option.

## Does it need an API key or a server?

No. RepoHerd runs as a GitHub Action and uses the workflow's built-in `GITHUB_TOKEN`. There is no server to deploy, no paid service and no AI key. The permissions it needs are in the sample workflow in [Install](../README.md#install), and [Is it safe?](../README.md#is-it-safe) summarises the design.
