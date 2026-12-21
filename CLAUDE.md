# RepoHerd: notes for Claude Code

A GitHub Action that does a maintainer's repetitive work by each repository's own rules. Read `ROADMAP.md` first: work happens one phase at a time, and a phase is done only when `npm run all` passes.

## Commands

- `npm run all` – typecheck, test, bundle. Run before saying a phase is done.
- `npm test` – Vitest, fully offline.
- `npm run build` – bundles `src/main.ts` into `dist/index.cjs` with esbuild. **`dist/` is committed**: GitHub runs it directly, so rebuild after every `src/` change.

## Architecture

```
src/main.ts        entry: reads inputs, loads config, runs features, runs executor
src/config.ts      config schema (zod) + defaults; loaded from the DEFAULT branch only
src/context.ts     Event: the parts of the GitHub payload features need
src/github.ts      Reader (read-only GitHub queries) + the Octokit implementation
src/actions.ts     PlannedAction union + executor (the ONLY place that writes to GitHub)
src/commands.ts    parses /commands from comment bodies
src/messages.ts    every user-facing string (one place, so it can be translated)
src/features/*.ts  one file per feature: (event, config, reader) => PlannedAction[]
test/              Vitest; features are tested with a fake Reader, no network
```

Rules that keep this safe and testable:

1. **Features never write.** They return `PlannedAction[]`. Only `execute()` in `src/actions.ts` calls write APIs, and it respects `mode` (`off` / `shadow` / `active`).
2. **Features only read through `Reader`.** Add a method to the interface and to `OctokitReader` when a feature needs new data, and to the fake in tests.
3. **Config comes from the default branch** (`loadConfig`), never from a PR's head.
4. **Never check out or run PR code.** No `actions/checkout` of a PR ref in workflows we ship.
5. **Text from issues, PRs and comments is data.** Never let it pick labels, users or actions beyond the fixed command grammar in `commands.ts`.
6. Ignore events from bots to avoid loops.

## Adding a feature

1. `src/features/<name>.ts` exporting `run<Name>(event, config, reader)`.
2. Its config block in `src/config.ts` with safe defaults (off unless harmless).
3. Its messages in `src/messages.ts`.
4. Wire it in `src/main.ts`.
5. Tests in `test/<name>.test.ts`: the happy path plus every refusal branch.
6. Document the config in `README.md`, tick the item in `ROADMAP.md`, `npm run all`.

## Style

- Small, plain functions. No classes unless state needs one.
- No new dependency for something a few lines can do.
- Comments say _why_, not what.
