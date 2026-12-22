<div align="center">

# RepoHerd

**Put the boring parts of maintaining a GitHub repository on autopilot.**

[![CI](https://github.com/Viranshul-P/repoherd/actions/workflows/ci.yml/badge.svg)](https://github.com/Viranshul-P/repoherd/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/Viranshul-P/repoherd)](https://github.com/Viranshul-P/repoherd/releases)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Good first issues](https://img.shields.io/github/issues/Viranshul-P/repoherd/good%20first%20issue?label=good%20first%20issues&color=7057ff)](https://github.com/Viranshul-P/repoherd/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22)

[Install](#install) · [FAQ](docs/faq.md) · [Roadmap](ROADMAP.md) · [Contribute](CONTRIBUTING.md) · [Share an idea](https://github.com/Viranshul-P/repoherd/discussions/categories/ideas)

</div>

Maintainers spend hours on the same chores: assigning issues, checking pull requests, asking for rebases, re-running tests, merging, cleaning up.

RepoHerd is a free GitHub Action that does those chores **by your rules**, on any repository. There is no server to run and no AI key to buy.

⭐ **Like the idea? [Star the repository](https://github.com/Viranshul-P/repoherd).** It helps other maintainers and contributors find it.

## What we're automating

| A maintainer's job                                 | Status     | Works today                                              |
| -------------------------------------------------- | ---------- | -------------------------------------------------------- |
| **Issues:** who works on what                      | ✅ Started | `/take` and `/release`, with a limit per person          |
| **Pull request checks:** does it follow the rules? | ✅ Started | Linked issue check, with one comment that updates itself |
| **Reviews:** make them faster                      | ✅ Started | Open any PR in its own folder; size labels               |
| **Branches:** updates, rebases, conflicts          | 🔜 Planned |                                                          |
| **Tests:** explain failures, re-run flaky ones     | 🔜 Planned |                                                          |
| **Merging:** merge by your rules, then clean up    | 🔜 Planned |                                                          |
| **Housekeeping:** reminders and a weekly summary   | 🔜 Planned |                                                          |

Every job is split into small issues that anyone can pick up. See the [roadmap](ROADMAP.md).

## Install

**1.** Run this inside your repository (needs [Node.js](https://nodejs.org) 22 or newer):

```bash
npx github:Viranshul-P/repoherd init
```

It adds a workflow file and a settings file, and never changes files you already have. Commit both to your default branch and push.

<details>
<summary>No Node.js? Add the file by hand</summary>

Create `.github/workflows/repoherd.yml` with this content:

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

</details>

**2.** Allow the workflow to run on pull requests. GitHub needs [one extra setting](docs/setup.md#allow-pull-request-checks) on public repositories. Only want `/take` and `/release`? Delete the `pull_request_target` lines from the workflow file and skip this step.

**3.** That's it. RepoHerd starts in **shadow mode**: it only writes what it _would_ do in the workflow run's summary, and changes nothing.

**4.** Happy with what you see? Switch it on in `.github/repoherd.yml`:

```yaml
mode: active
```

All options are in [docs/configuration.md](docs/configuration.md).

## Review a pull request in its own folder

Run this inside your clone, with the number of the pull request:

```bash
npx github:Viranshul-P/repoherd review 123
```

It opens the pull request in a separate folder (a git worktree) next to your repository. Your own branch and unsaved work stay untouched, and nothing from the pull request is run.

## Is it safe?

- It changes nothing until you say `mode: active`.
- It never downloads or runs code from a pull request in your workflow.
- It reads its rules only from your default branch, so a pull request can't change them.
- Text in issues and pull requests can't give it orders, except the few fixed commands above.

Found a security problem? [Report it privately](SECURITY.md).

## Join in

Beginners are welcome. Setup is one command, and the tests need no accounts or keys.

- **Want a task?** Read [Start here](https://github.com/Viranshul-P/repoherd/issues/24), pick a [good first issue](https://github.com/Viranshul-P/repoherd/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22+no%3Aassignee) and comment `/take`.
- **Have your own goal?** Tell us which chore you want gone in [Ideas](https://github.com/Viranshul-P/repoherd/discussions/categories/ideas). If it helps maintainers, we'll help you build it here.
- **Maintain a project?** Try shadow mode and tell us what it got wrong.

Made by [@Viranshul-P](https://github.com/Viranshul-P) and [contributors](https://github.com/Viranshul-P/repoherd/graphs/contributors). [MIT license](LICENSE).
