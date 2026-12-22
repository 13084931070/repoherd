# Configuration

RepoHerd reads `.github/repoherd.yml` from your **default branch**. Every option is optional. A typo is an error, so mistakes never go unnoticed.

```yaml
mode: active # off, shadow (default: only report) or active

claims:
  enabled: true # default true
  max_per_user: 2 # open issues one person can hold, 1 to 50 (default 2)
  blocked_labels: # issues with these labels can't be taken (default none)
    - maintainers-only

checks:
  enabled: true # default true
  skip_maintainers: true # don't check pull requests by maintainers (default true)
  linked_issue:
    enabled: true # default true

pr_size: # not in v0 yet, see below
  enabled: true # default false
```

## Issue claims: `claims`

| Comment    | What happens                                                                                     |
| ---------- | ------------------------------------------------------------------------------------------------ |
| `/take`    | You get the issue, unless it's closed, taken, has a blocked label, or you already hold too many. |
| `/release` | You give the issue back so someone else can take it.                                             |

If RepoHerd says no, it replies with the reason. A command only counts when it is alone on its line, so quoting someone else's `/take` does nothing.

## Pull request checks: `checks`

RepoHerd runs every enabled check and sets one status, `repoherd/checks`. If something needs fixing, it posts one comment and updates it as the author fixes things.

| Check          | What it checks                                                | Options   | Default |
| -------------- | ------------------------------------------------------------- | --------- | ------- |
| `linked_issue` | The pull request closes at least one issue in the repository. | `enabled` | on      |

More checks are [waiting to be built](https://github.com/Viranshul-P/repoherd/issues?q=is%3Aissue+is%3Aopen+label%3A%22area%3A+checks%22).

## Size labels: `pr_size`

> **Not in `v0` yet.** This arrives with the next release. Until then, adding `pr_size` to a repository that uses `@v0` is reported as an unknown option.

Adds one label to each pull request and keeps it up to date: `size: S` (up to 50 changed lines), `size: M` (up to 250) or `size: L` (more). Lock files and generated files count too.
