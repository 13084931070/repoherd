# Contributing to RepoHerd

Thanks for helping! RepoHerd is a GitHub Action written in TypeScript. You don't need a GitHub token, an API key or any paid tool: tests run fully offline.

**Quick links:** [Start here](https://github.com/Viranshul-P/repoherd/issues/24) · [Good first issues](https://github.com/Viranshul-P/repoherd/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22+no%3Aassignee) · [All open issues](https://github.com/Viranshul-P/repoherd/issues?q=is%3Aissue+is%3Aopen+no%3Aassignee) · [Discussions](https://github.com/Viranshul-P/repoherd/discussions) · [Architecture (AGENTS.md)](AGENTS.md) · [Adding a check](docs/adding-a-check.md)

## Your first contribution, step by step

1. **Pick an issue** with no assignee. New here? Start with [`good first issue`](https://github.com/Viranshul-P/repoherd/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22+no%3Aassignee). Read the whole issue.
2. **Claim it:** comment `/take` on its own line. RepoHerd (yes, this project) assigns it to you within a minute. Wait for that before you start.
3. **Set up.** Either:
   - **In the browser:** click **Code → Codespaces → Create codespace**. Everything installs and tests run automatically.
   - **On your machine** (Node 22 or newer; Windows, macOS and Linux all work):
     ```bash
     git clone https://github.com/<your-username>/repoherd   # your fork
     cd repoherd
     npm ci
     npm run all        # should pass before you change anything
     ```
4. **Create a branch:** `git checkout -b feat/12-title-length` (issue number + short name).
5. **Make the change.** [AGENTS.md](AGENTS.md) explains the code in one page; [docs/adding-a-check.md](docs/adding-a-check.md) walks through the most common task.
6. **Run `npm run all`** (typecheck, formatting, tests, build). `npm run format` fixes formatting.
7. **Commit** with a [Conventional Commit](https://www.conventionalcommits.org/) message, e.g. `feat(checks): add title_length check`. **Don't commit `dist/`**; it is rebuilt automatically after merge.
8. **Open a pull request.** Start the description with `Closes #<issue number>` and fill in the template. RepoHerd checks your PR and comments if something is missing.

## Claiming rules

- Comment `/take` to claim, `/release` to give an issue back. Giving one back is completely fine.
- You can hold **2 open issues** at a time.
- No hoarding: claim an issue only when you're ready to start. If an assigned issue has no pull request or update after **7 days**, a maintainer may ask you and then reassign it.
- Issues labelled `maintainers-only` or `discussion` can't be claimed.
- Please don't open a pull request for an issue assigned to someone else.

## Difficulty levels

| Label    | What it means                                                                                   | Typical time |
| -------- | ----------------------------------------------------------------------------------------------- | ------------ |
| `easy`   | One or two files, the issue says exactly what to do, closely follows an existing example.       | 1–3 hours    |
| `medium` | A new check or feature that needs a new GitHub query, or touches 3–5 files. Tests matter a lot. | half a day   |
| `hard`   | New events, scheduling, or design decisions. **Comment your plan on the issue before coding.**  | 1–3 days     |

## What a good pull request looks like

- Does one thing: what the issue asks, nothing more.
- Has tests for the success case **and** every failure or refusal case.
- Keeps user-facing text in `src/messages.ts`, friendly and specific.
- Follows the safety rules in [AGENTS.md](AGENTS.md#rules-these-keep-repoherd-safe-reviewers-will-reject-prs-that-break-them).
- Passes CI.

**Reviews:** a maintainer aims to reply within 2 days. If you push changes after a review, comment so we know it's ready again.

## Using AI tools and agents

AI assistants and coding agents are welcome here. The repo is set up for them: [AGENTS.md](AGENTS.md) is read automatically by Claude Code, Codex, Cursor, Copilot and others.

What we ask:

- **You** own the pull request. Read every line, run `npm run all`, and be ready to explain the change in your own words.
- Add an `Assisted-by: <tool and model>` line to the PR description. It never counts against you.
- One issue per pull request; no drive-by refactors.
- Pull requests with invented APIs, failing tests or unrelated changes are closed.

## Contribution programs (Social Winter of Code and others)

We take part in [Social Winter of Code](https://www.swoc.in/) Season 7 (1 Jan – 30 Mar 2027) and similar programs.

- Program issues carry the program label (`SWoC27`) plus a difficulty label (`easy` +20, `medium` +30, `hard` +40 points in SWoC).
- A maintainer adds the labels to your pull request when merging it. Only **merged** pull requests that close a program issue count.
- Two merged pull requests earn the SWoC certificate. After two `easy` merges, please move to `medium` or `hard` so newcomers still find easy issues.
- Questions about registration, points or certificates go to the program's own team; questions about this project go in [Discussions](https://github.com/Viranshul-P/repoherd/discussions).

## Other ways to help

- **Try RepoHerd on your own repository** in shadow mode and tell us what it would have done wrong.
- **Improve the docs:** if something confused you, fix it for the next person.
- **Report bugs** with the bug template; **suggest features** in Discussions.

## Code of Conduct

Everyone here follows our [Code of Conduct](CODE_OF_CONDUCT.md). Be kind; we were all first-timers once.
