# Adding a feature

A feature automates one maintainer chore, such as "label pull requests by size". Want to add a pull request rule instead? [Adding a check](adding-a-check.md) is easier.

## How it fits together

```
GitHub event  →  your feature  →  a list of planned actions  →  RepoHerd performs them
```

Your feature **never changes GitHub itself**. It returns what it wants done, and RepoHerd does it, or only reports it in shadow mode. That keeps features safe and easy to test.

## Example to copy

`pr_size` is the smallest real feature. Read these two files first:

- [`src/features/pr-size.ts`](../src/features/pr-size.ts): the feature
- [`test/pr-size.test.ts`](../test/pr-size.test.ts): its tests

## Steps

1. **Config:** add a block to `src/config.ts` with `enabled` set to `false` by default.
2. **Feature:** create `src/features/<name>.ts` with a function that takes `(event, config, reader)` and returns `PlannedAction[]`. Return `[]` when it's disabled, when the event isn't yours, or when a bot caused it.
3. **Connect it:** add one line to the list in `src/main.ts`.
4. **Words:** put any text people will read in `src/messages.ts`.
5. **Tests:** use the helpers in `test/fakes.ts`. Cover the normal case, every "do nothing" case, and "off by default".
6. **Docs:** describe the options in [configuration.md](configuration.md).
7. Run `npm run all`.

## Sometimes you also need

- **New information from GitHub:** add a method to `Reader` in `src/github.ts`, plus a default in `test/fakes.ts`.
- **A new kind of change** (say, requesting a review): add it to `PlannedAction` and `execute()` in `src/actions.ts`.
- **A new event** (say, a merged pull request): add it to `src/context.ts`.
