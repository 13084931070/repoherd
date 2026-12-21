# Contributing to RepoHerd

Thanks for helping! RepoHerd is a GitHub Action written in TypeScript. Tests run fully offline: you don't need a GitHub token or an AI key to work on it.

## Your first contribution, step by step

1. **Pick an issue** labelled `good first issue` (or `easy`, `medium`, `hard`). Read it and its comments.
2. **Claim it:** comment `/take` on its own line. RepoHerd assigns it to you. You can hold **2 issues** at a time. Can't continue? Comment `/release`, that's completely fine.
3. **Set up** (Node 22 or newer):
   ```bash
   git clone https://github.com/<you>/repoherd
   cd repoherd
   npm ci
   npm run all      # typecheck + tests + build; should pass before you change anything
   ```
4. **Make your change** on a new branch. Read [CLAUDE.md](CLAUDE.md): it explains the architecture in one page.
5. **Run `npm run all` again**, then commit your change **and the rebuilt `dist/` folder** (GitHub runs `dist/` directly; CI fails if it is out of date).
6. **Open a pull request** that says `Closes #<issue>` and fill in the template.

## What a good pull request looks like

- Does one thing, the thing the issue asks for.
- Has tests for the happy path **and** every refusal case.
- Keeps all user-facing text in `src/messages.ts`.
- Never makes a feature write to GitHub directly: features return planned actions, and only `src/actions.ts` performs them.

## Using AI tools

AI help is welcome. You are responsible for every line you submit: read it, understand it, test it, and be ready to explain it in review. Pull requests that look generated and untested get closed.

## Contribution programs

We take part in programs like Social Winter of Code. Program issues carry the program's label and a difficulty label (`easy`, `medium`, `hard`); a maintainer copies the labels to your pull request when it is merged. Only merged pull requests that close a program issue count.

## Code of Conduct

Everyone here follows our [Code of Conduct](CODE_OF_CONDUCT.md).
