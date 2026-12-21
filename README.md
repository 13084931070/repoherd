# RepoHerd

**Herd your repos.** RepoHerd is a co-maintainer for open source maintainers. It does the repetitive parts of running a busy repository, by your repository's own rules. No server to host, no AI key needed.

Built for repositories that take part in contribution programs like Social Winter of Code, GSSoC and Hacktoberfest, where dozens of first-time contributors arrive at once.

> **Status: early (Phase 0).** Issue claims work today. Pull request checks, program presets and the merge autopilot are next: see the [roadmap](ROADMAP.md).

## What it does today

Contributors claim issues with a comment:

| Comment    | What happens                                                                                                                |
| ---------- | --------------------------------------------------------------------------------------------------------------------------- |
| `/take`    | Assigns the issue to them, unless it's closed, already taken, has a blocked label, or they're already at their claim limit. |
| `/release` | Unassigns them so someone else can take it.                                                                                 |

Every refusal gets a short, friendly reply that says why and what to do instead. Commands only count when they're alone on their own line, so quoting someone's `/take` does nothing.

## Quick start

1. Add `.github/workflows/repoherd.yml`:

   ```yaml
   name: repoherd
   on:
     issue_comment:
       types: [created]

   permissions:
     contents: read
     issues: write

   concurrency:
     group: repoherd-${{ github.event.issue.number }}
     cancel-in-progress: false

   jobs:
     RepoHerd:
       runs-on: ubuntu-latest
       steps:
         - uses: Viranshul-P/repoherd@v0
   ```

2. Optionally add `.github/repoherd.yml` (below). Without it, RepoHerd runs in **shadow mode**: it writes what it _would_ do to the workflow run summary and changes nothing.

3. When you're happy with what shadow mode reports, set `mode: active`.

## Configuration

`.github/repoherd.yml`, always read from your **default branch**, so a pull request can never change the rules it is judged by. Unknown keys are an error, so typos don't get silently ignored.

```yaml
mode: active # off | shadow (default) | active

claims:
  enabled: true # default true
  max_per_user: 2 # open assigned issues one person may hold here (1-50, default 2)
  blocked_labels: # issues with any of these labels can't be claimed (case-insensitive)
    - maintainers-only
```

## Safety

RepoHerd is built to be safe to run on a public repository:

- Shadow mode is the default.
- It never checks out or runs pull request code.
- It reads config only from the default branch.
- Text in issues, PRs and comments is never treated as instructions; only the fixed commands above are recognised.
- It ignores comments from bots, so it can't loop with other bots.

See [SECURITY.md](SECURITY.md) to report a problem privately.

Known limit: GitHub queues at most one waiting run per issue, so if three people comment `/take` within seconds, the middle comment may get no reply. The issue still goes to exactly one person.

## Contributing

New here? Start with [CONTRIBUTING.md](CONTRIBUTING.md). Pick an issue labelled `good first issue`, comment `/take`, and RepoHerd will assign it to you. Yes, we use it on itself.

## Maintainers

- [@Viranshul-P](https://github.com/Viranshul-P)

## License

[MIT](LICENSE)
