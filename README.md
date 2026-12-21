<div align="center">

# RepoHerd

**Herd your repos.** A co-maintainer for open source maintainers.

RepoHerd is a free GitHub Action that does the repetitive parts of running a busy repository, by your repository's own rules: issue claims with `/take`, pull request checks with friendly fix-it comments, and (soon) contribution-program presets and a merge autopilot. No server to host, no AI key needed.

[![CI](https://github.com/Viranshul-P/repoherd/actions/workflows/ci.yml/badge.svg)](https://github.com/Viranshul-P/repoherd/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/Viranshul-P/repoherd)](https://github.com/Viranshul-P/repoherd/releases)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Good first issues](https://img.shields.io/github/issues/Viranshul-P/repoherd/good%20first%20issue?label=good%20first%20issues&color=7057ff)](https://github.com/Viranshul-P/repoherd/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22)
[![SWoC 2027](https://img.shields.io/badge/Social%20Winter%20of%20Code-2027-0e8a16)](https://www.swoc.in/)

</div>

## Why

When a repository joins Hacktoberfest, GSSoC or Social Winter of Code, or simply gets popular, maintainers spend their evenings on the same chores: assigning issues, reminding people to link the issue, chasing duplicate pull requests, explaining the rules again. RepoHerd does those chores for you, politely and consistently, and leaves the real decisions to you.

## What it does today

### Issue claims

| A contributor comments | RepoHerd                                                                                                                 |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `/take`                | Assigns the issue to them, unless it's closed, already taken, has a blocked label, or they already hold too many issues. |
| `/release`             | Unassigns them so someone else can take it.                                                                              |

Every refusal is a short, friendly reply that says why and what to do instead. Commands only count alone on their own line, so quoting someone's `/take` does nothing.

### Pull request checks

On every pull request, RepoHerd runs your enabled checks, sets one commit status (`repoherd/checks`, which you can make required) and keeps **one** summary comment up to date as the author fixes things:

> ### RepoHerd checks
>
> @alice, thanks for the pull request! Please fix the items marked ❌ below. This comment updates itself when you push or edit the description.
>
> |     | Check        | Result                                                                                           |
> | --- | ------------ | ------------------------------------------------------------------------------------------------ |
> | ❌  | Linked issue | No linked issue. Add `Closes #123` (with the real issue number) to the pull request description. |

| Check          | What it checks                                       | Default |
| -------------- | ---------------------------------------------------- | ------- |
| `linked_issue` | The PR closes at least one issue in this repository. | on      |

More checks are being built right now: see the [open issues](https://github.com/Viranshul-P/repoherd/issues?q=is%3Aissue+is%3Aopen+label%3A%22area%3A+checks%22).

## Quick start

1. Add `.github/workflows/repoherd.yml`:

   ```yaml
   name: repoherd
   on:
     issue_comment:
       types: [created]
     pull_request_target:
       types: [opened, edited, synchronize, reopened, ready_for_review]

   permissions:
     contents: read
     issues: write
     pull-requests: write
     statuses: write

   concurrency:
     group: repoherd-${{ github.event.issue.number || github.event.pull_request.number }}
     cancel-in-progress: false

   jobs:
     repoherd:
       runs-on: ubuntu-latest
       steps:
         - uses: Viranshul-P/repoherd@v0
   ```

   `pull_request_target` is safe here because RepoHerd never checks out or runs pull request code. Don't add a checkout of the PR to this workflow.

2. **Allow `pull_request_target` for this one workflow.** Since December 2026, GitHub blocks this event on public repositories unless an Actions policy allows it (PR runs fail with "Startup failure"). It is safe for RepoHerd, which never checks out or runs pull request code. Scope the policy to RepoHerd's workflow file so your other workflows keep GitHub's protection:
   - **In the browser:** Settings → Actions → Policies → New policy. Enforcement **Active**; target the workflow `.github/workflows/repoherd.yml`; under _Restrict events_ allow `issue_comment` and `pull_request_target`.
   - **Or with the GitHub CLI** (repository admin):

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

   Only using `/take` and `/release`? Drop the `pull_request_target` trigger from the workflow and skip this step.

3. Without a config file RepoHerd runs in **shadow mode**: it writes what it _would_ do to the workflow run summary and changes nothing. Watch it for a few days.

4. When you're happy, add `.github/repoherd.yml` with `mode: active`.

## Configuration

`.github/repoherd.yml`, always read from your **default branch**, so a pull request can never change the rules it is judged by. Unknown keys are an error, so typos never get silently ignored.

```yaml
mode: active # off | shadow (default) | active

claims:
  enabled: true # default true
  max_per_user: 2 # open assigned issues one person may hold here (1-50, default 2)
  blocked_labels: # issues with these labels can't be claimed (case-insensitive)
    - maintainers-only

checks:
  enabled: true # default true
  skip_maintainers: true # don't check PRs by owners, members and collaborators (default true)
  linked_issue:
    enabled: true # default true
```

## Safety

RepoHerd is built to be safe on public repositories:

- **Shadow mode by default.** Nothing is written until you set `mode: active`.
- **Never runs pull request code**, and never checks it out.
- **Rules come only from your default branch.**
- **Text is data, not instructions.** Only the fixed commands above are recognised; nothing in an issue or PR can make RepoHerd do anything else.
- **Ignores bots**, so it can't loop with other automation.

Found a problem? See [SECURITY.md](SECURITY.md) to report it privately.

## Roadmap

RepoHerd grows in small phases ([full roadmap](ROADMAP.md)):

- ✅ Issue claims · ✅ Pull request check framework
- 🚧 More checks · Program presets (SWoC, GSSoC, Hacktoberfest…) · Stale-claim reminders
- ⏳ Risk classification · Merge autopilot · AI reviewer plug-ins · A maintainer dashboard

## Contributing

RepoHerd is built by its community, and it's beginner-friendly by design: tests run offline, setup is one command (or one click in Codespaces), and every check lives in its own file.

1. Read the pinned [Start here issue](https://github.com/Viranshul-P/repoherd/issues/24), then find an [unassigned `good first issue`](https://github.com/Viranshul-P/repoherd/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22+no%3Aassignee).
2. Comment `/take`, and RepoHerd assigns it to you.
3. Follow [CONTRIBUTING.md](CONTRIBUTING.md).

Using an AI coding agent? It will read [AGENTS.md](AGENTS.md) automatically.

## Maintainers

- [@Viranshul-P](https://github.com/Viranshul-P)

## License

[MIT](LICENSE)
