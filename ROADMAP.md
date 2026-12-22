# Roadmap

## Our goal

**Any maintainer should be able to put the repetitive work of their repository on autopilot, by their own rules.**

You keep the decisions. RepoHerd does the chores.

## The jobs

Each job grows step by step. Pick any open issue, in any order.

### 1. Issues

Who is working on what?

- ✅ Claim with `/take`, give back with `/release`, limit per person
- 🟢 Easy: `/help` ([#28](https://github.com/Viranshul-P/repoherd/issues/28)), `/assign` alias ([#5](https://github.com/Viranshul-P/repoherd/issues/5)), welcome message ([#6](https://github.com/Viranshul-P/repoherd/issues/6))
- 🟡 Medium: only allow some labels to be taken ([#14](https://github.com/Viranshul-P/repoherd/issues/14)), ask for details on empty issues ([#39](https://github.com/Viranshul-P/repoherd/issues/39))
- 🔴 Hard: remind and release stale claims ([#23](https://github.com/Viranshul-P/repoherd/issues/23)), release someone else's claim ([#20](https://github.com/Viranshul-P/repoherd/issues/20))

### 2. Pull request checks

Does the pull request follow the project's rules?

- ✅ Linked issue, one summary comment, one status
- 🟢 Easy: title length ([#2](https://github.com/Viranshul-P/repoherd/issues/2)), description length ([#3](https://github.com/Viranshul-P/repoherd/issues/3)), conventional title ([#4](https://github.com/Viranshul-P/repoherd/issues/4))
- 🟡 Medium: author assigned ([#10](https://github.com/Viranshul-P/repoherd/issues/10)), template filled ([#11](https://github.com/Viranshul-P/repoherd/issues/11)), duplicates ([#12](https://github.com/Viranshul-P/repoherd/issues/12)), too many open PRs ([#13](https://github.com/Viranshul-P/repoherd/issues/13)), valid config ([#15](https://github.com/Viranshul-P/repoherd/issues/15)), sign-off ([#33](https://github.com/Viranshul-P/repoherd/issues/33)), blocked files ([#34](https://github.com/Viranshul-P/repoherd/issues/34))
- 🔴 Hard: protected paths for newcomers ([#19](https://github.com/Viranshul-P/repoherd/issues/19)), easier setup ([#27](https://github.com/Viranshul-P/repoherd/issues/27))

### 3. Reviews

Help the maintainer review faster.

- ✅ Size labels, and opening a pull request in its own worktree
- 🟢 Easy: choose your own size limits ([#29](https://github.com/Viranshul-P/repoherd/issues/29)), clean up review folders ([#31](https://github.com/Viranshul-P/repoherd/issues/31))
- 🟡 Medium: label by changed files ([#35](https://github.com/Viranshul-P/repoherd/issues/35)), ask a reviewer automatically ([#36](https://github.com/Viranshul-P/repoherd/issues/36))
- 🔴 Hard: plug in an AI reviewer, always optional ([#47](https://github.com/Viranshul-P/repoherd/issues/47))

### 4. Branches

Keep pull requests ready to merge.

- 🔴 Hard: spot conflicts and explain the rebase ([#42](https://github.com/Viranshul-P/repoherd/issues/42)), update a branch with `/update` ([#43](https://github.com/Viranshul-P/repoherd/issues/43))

### 5. Tests

Make failed tests less painful.

- 🔴 Hard: explain what failed ([#44](https://github.com/Viranshul-P/repoherd/issues/44)), re-run flaky tests with `/retest` ([#45](https://github.com/Viranshul-P/repoherd/issues/45))

### 6. Merging

Merge what is safe, and leave the rest to a human.

- 🟡 Medium: work out what kind of change it is ([#38](https://github.com/Viranshul-P/repoherd/issues/38)), thank first-time contributors ([#37](https://github.com/Viranshul-P/repoherd/issues/37))
- 🔴 Hard: design merging by your own rules ([#46](https://github.com/Viranshul-P/repoherd/issues/46))

### 7. Housekeeping

Keep the repository tidy.

- 🔴 Hard: remind quiet pull requests ([#48](https://github.com/Viranshul-P/repoherd/issues/48)), weekly summary ([#49](https://github.com/Viranshul-P/repoherd/issues/49))

### Also: setup and contribution programs

- Easier setup: `repoherd init` ([#40](https://github.com/Viranshul-P/repoherd/issues/40)), editor autocomplete ([#41](https://github.com/Viranshul-P/repoherd/issues/41)), example configs ([#32](https://github.com/Viranshul-P/repoherd/issues/32)), docs site ([#16](https://github.com/Viranshul-P/repoherd/issues/16))
- Programs such as Social Winter of Code: ready-made settings ([#21](https://github.com/Viranshul-P/repoherd/issues/21)), copy labels on merge ([#22](https://github.com/Viranshul-P/repoherd/issues/22)), setup guide ([#7](https://github.com/Viranshul-P/repoherd/issues/7))

## What comes first

1. **Now:** more checks, more issue commands, easier setup.
2. **Next:** branches and tests.
3. **Later:** merging by rules, AI reviewers, a dashboard for all your repositories.

This is a plan, not a promise. If you want to build something from "Later" today, tell us.

## Bring your own goal

Is there a chore you're tired of? You don't have to wait for it to appear here.

1. Post it in [Ideas](https://github.com/Viranshul-P/repoherd/discussions/categories/ideas): what do you do by hand today, and what should happen instead?
2. We agree on the smallest useful version.
3. It becomes an issue, and you get the first chance to build it.

## Rules we won't break

1. Nothing changes until the maintainer turns it on.
2. Rules come only from the default branch.
3. Code from a pull request never runs with write access.
4. Text in issues and pull requests is never treated as an order.
5. A human always has the last word.
6. Everything works without AI.
