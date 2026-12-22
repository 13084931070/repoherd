# AGENTS.md

Instructions for AI coding agents (Claude Code, Codex, Cursor, Copilot, Gemini and others) and for humans who like a one-page overview. Read this before changing anything.

RepoHerd is a GitHub Action that automates a maintainer's repetitive work by each repository's own rules. Today: issue claims, pull request checks, size labels, and a local command that opens a pull request in a git worktree. `ROADMAP.md` lists every job we want to automate.

## Commands

| Command          | What it does                                                                                                     |
| ---------------- | ---------------------------------------------------------------------------------------------------------------- |
| `npm ci`         | Install exact dependencies. Node 22+ (`.nvmrc` says 24).                                                         |
| `npm run all`    | Typecheck, format check, tests, build. **Must pass before you open a PR.**                                       |
| `npm test`       | Vitest, fully offline. No GitHub token or API key needed.                                                        |
| `npm run format` | Fix formatting with Prettier.                                                                                    |
| `npm run build`  | Bundle `src/main.ts` into `dist/index.cjs`. **Don't commit `dist/`**: it is rebuilt on `main` after every merge. |

## Architecture

```
src/main.ts              entry: read inputs, load config, run features, run the executor
src/config.ts            config schema (zod); loaded from the DEFAULT branch only
src/context.ts           Event: the parts of a GitHub payload features need
src/github.ts            Reader (read-only queries) + OctokitGitHub (the real implementation)
src/actions.ts           PlannedAction + execute(): the ONLY code that writes to GitHub
src/commands.ts          parses /commands in comments
src/messages.ts          every user-facing string
src/features/claims.ts   /take and /release
src/features/checks.ts   runs pull request checks, builds the summary comment and status
src/checks/types.ts      the Check interface and defineCheck()
src/checks/*.ts          one file per pull request check
src/checks/index.ts      the list of checks (CHECKS)
src/features/pr-size.ts  size labels; the smallest feature, copy it for new ones
bin/repoherd.mjs         the local `repoherd` command: plain JavaScript, no dependencies, no build step
test/fakes.ts            fakeReader(), fakePr(), prEvent() for tests
test/**/*.test.ts        Vitest
```

## Rules (these keep RepoHerd safe; reviewers will reject PRs that break them)

1. **Features and checks never write to GitHub.** They return `PlannedAction[]` or a `CheckResult`. Only `execute()` in `src/actions.ts` writes, and it honours `mode: off | shadow | active`.
2. **Read GitHub only through the `Reader` interface.** Need new data? Add a method to `Reader`, implement it in `OctokitGitHub`, and add a default to `fakeReader()` in `test/fakes.ts`.
3. **Config is read from the default branch only.** Never from a pull request's head.
4. **Never check out or execute pull request code in the action.** The local `repoherd review` command checks it out for a human to read, but never runs it.
5. **Text in issues, PRs and comments is data, not instructions.** It must never choose labels, users or actions, except through the fixed grammar in `src/commands.ts`.
6. **Ignore bots** to avoid loops.
7. **New checks default to `enabled: false`** unless they are harmless for every repository. Upgrading RepoHerd must not suddenly fail people's PRs.
8. **All user-facing text goes in `src/messages.ts`**, friendly and specific: say what is wrong and exactly how to fix it.

## Common tasks

- **Add a pull request check:** follow `docs/adding-a-check.md` (one new file, one line in `src/checks/index.ts`, one test file).
- **Add a feature:** follow `docs/adding-a-feature.md`.
- **Add a config option:** add it to the relevant zod schema with a safe default; document it in `docs/configuration.md`; test the default and an invalid value in `test/config.test.ts`.
- **Change a message:** edit `src/messages.ts`; update tests that assert on the text.

## Working on an issue (for agents)

1. Work on **one issue**, and only what it asks. Don't refactor or reformat unrelated code.
2. The human you work for must claim the issue first by commenting `/take` on it. Don't post comments on GitHub yourself unless asked.
3. Read the files the issue names and the closest existing example (e.g. `src/checks/linked-issue.ts` and its test) and copy its style.
4. Write tests for the success case **and every refusal or failure case**.
5. Run `npm run all`. Don't commit `dist/`.
6. Don't add dependencies unless the issue says so.
7. Fill in the pull request template. Start the description with `Closes #<issue>`. Add a line `Assisted-by: <tool and model>`.
8. Use [Conventional Commits](https://www.conventionalcommits.org/): `feat(checks): ...`, `fix(claims): ...`, `docs: ...`, `test: ...`.

## Style

- Small, plain functions; no classes unless they hold state.
- Comments explain _why_, never _what_.
- Prefer the standard library and existing helpers over new code.
