# Roadmap

RepoHerd grows in phases. Each phase is small enough to build, test and review in a few focused sessions, and ends with everything green (`npm run all`). Items marked **(open issue)** are waiting for contributors: look for them in the issue tracker.

The long-term goal: **a co-maintainer for maintainers.** It runs a repository's whole pull request flow by that repository's own rules: claims, checks, review, keeping branches up to date, merging and cleanup. The rules engine never needs an AI key. AI reviewers can be plugged in.

Status key: ✅ done · 🚧 in progress · ⏳ planned

## Stage 1: the gatekeeper (v0.x)

### Phase 0: foundations ✅

- TypeScript GitHub Action skeleton (`action.yml`, esbuild bundle in `dist/`).
- Config file `.github/repoherd.yml`, validated, **read only from the default branch**.
- Engine: features return _planned actions_; one executor performs them. `mode: shadow` (default) only reports what it would do.
- First feature: **issue claims** with `/take` and `/release`, a per-person claim limit, and labels that block claiming.
- Offline tests, CI, docs, and the action running on its own repository.

### Phase 1: pull request checks 🚧

- ✅ Trigger on `pull_request_target` (safe: never checks out PR code).
- ✅ Pluggable checks: one file per check, each with its own config block.
- ✅ One summary comment per PR, updated in place, and a commit status (`repoherd/checks`) maintainers can make required.
- ✅ `linked_issue`: the PR closes an issue.
- More checks **(open issues)**: author is assigned to the linked issue; PR template filled in; no other open PR for the same issue; per-person open PR limit; restricted paths for first-time contributors; title length; description length.

### Phase 2: program presets and labels ⏳

- `program: swoc` (and gssoc, ecwoc, apertre, wocs, kwoc, hacktoberfest): each preset sets the program label, difficulty labels and points.
- Claims can require a program or difficulty label.
- `/labels sync` (maintainers only) creates the preset's labels.
- On merge, copy the difficulty and program labels from the linked issue to the PR, so program leaderboards count it.

### Phase 3: housekeeping on a schedule ⏳

- Stale claims: one reminder after N days without a PR or comment, then auto-release.
- Stale PRs: nudge, then label.
- Weekly digest issue for the maintainer (open claims, waiting PRs, who needs a review).

### Phase 4: launch 🚧

- ✅ `v0.1.0` released early (claims + check framework) with a moving `v0` tag, so people can try it now.
- ✅ Contributor setup: AGENTS.md, guides, Codespaces, labelled issues, Discussions.
- Publish to GitHub Marketplace.
- Docs site (GitHub Pages): quick start, config reference, a copy-paste setup per program **(open issue)**.
- Program submissions: SWoC, ECWoC, Apertre, FOSS Hack, GSSoC.

## Stage 2: the co-maintainer (v1.x)

### Phase 5: risk classifier ⏳

- Classify each PR from the **actual diff**, never its description: docs-only, tests-only, small code, config/CI, dependencies, the bot's own files.
- Shadow merge plan: "would merge because…" / "needs a human because…".

### Phase 6: merge autopilot ⏳

- Keep PRs mergeable: update or rebase the branch when it falls behind; label and ping on conflicts.
- Merge by policy (e.g. `docs-only + checks green + 1 approval → squash`), using GitHub's merge queue when the branch has one.
- Merge only if every required check passed on the exact commit judged; never auto-merge `.github/`, workflows, dependency files or RepoHerd's own config.
- After merge: thank the author, close the linked issue, delete the branch, release claims.

### Phase 7: AI plug-ins ⏳

- Hand a PR to an AI reviewer the repository already uses (Claude, Codex, Gemini, PR-Agent) or a free-tier API.
- AI findings can only **raise** risk, never lower it. PR text is always data, never instructions.

### Phase 8: beyond Actions ⏳

- Maintainer dashboard and per-repo leaderboard page.
- Local CLI: `npx repoherd review 123` opens the PR in a git worktree for hands-on review.
- GitHub App version for maintainers who don't want a workflow file.

## Safety rules (every phase)

1. Shadow mode is the default.
2. Rules come only from the default branch; a PR can never change the rules it is judged by.
3. Never run PR code with write access or secrets.
4. Never act on instructions inside issue, PR or comment text.
5. Humans win: a `hold` label, a "changes requested" review or `mode: off` stops all writes.
