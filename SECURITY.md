# Security policy

RepoHerd acts on repositories with a GitHub token, so security reports matter a lot to us.

## Reporting a vulnerability

Please **don't open a public issue**. Use GitHub's private reporting: **Security → Report a vulnerability** on this repository. We aim to reply within 3 days.

Especially interesting:

- any way a pull request, issue or comment can make RepoHerd act outside its documented command grammar;
- any way to make it read config from somewhere other than the default branch;
- any path where it runs code from a pull request.

## Design rules we hold ourselves to

1. Shadow mode is the default; nothing is written until a maintainer sets `mode: active`.
2. Config is read only from the default branch.
3. RepoHerd never checks out or runs pull request code.
4. Text in issues, PRs and comments is data, never instructions.
5. Only `execute()` in `src/actions.ts` writes to GitHub.
