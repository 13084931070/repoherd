# Adding a pull request check

A check looks at a pull request and says pass or fail, with a one-line message. RepoHerd runs every enabled check, sets one commit status (`repoherd/checks`) and keeps one summary comment up to date.

Each check lives in its own file, so many people can add checks at the same time without conflicts.

## 1. Create `src/checks/<your-check>.ts`

Example: a check that the pull request title is not too short.

```ts
import { z } from "zod";
import { messages as m } from "../messages.js";
import { defineCheck } from "./types.js";

/** The PR title must have at least `min_length` characters. */
export const titleLength = defineCheck({
  id: "title_length", // snake_case; also the config key
  title: "Title length", // shown in the summary table
  config: z.strictObject({
    enabled: z.boolean().default(false), // new checks are off by default
    min_length: z.number().int().min(1).default(10),
  }),
  async run(pr, config) {
    return pr.title.trim().length >= config.min_length
      ? { passed: true, message: m.titleLengthOk() }
      : { passed: false, message: m.titleTooShort(config.min_length) };
  },
});
```

`run(pr, config, reader)` gets:

- `pr`: number, title, body, author, `authorIsMaintainer`, `headSha` (see `src/checks/types.ts`);
- `config`: your check's own block from `.github/repoherd.yml`, already validated;
- `reader`: read-only GitHub queries (see `Reader` in `src/github.ts`). Need something new? Add a method there, implement it in `OctokitGitHub`, and give it a default in `test/fakes.ts`.

Never write to GitHub from a check. Return the result; RepoHerd does the rest.

## 2. Add messages to `src/messages.ts`

```ts
  titleLengthOk: () => "Title looks good.",
  titleTooShort: (min: number) => `The title is shorter than ${min} characters. Describe the change in a few words.`,
```

A failure message must say **what is wrong and how to fix it**.

## 3. Register it in `src/checks/index.ts`

```ts
export const CHECKS: Check<any>[] = [linkedIssue, titleLength];
```

That's all the wiring: the config schema picks it up automatically, so users can write:

```yaml
checks:
  title_length:
    enabled: true
    min_length: 15
```

## 4. Test it in `test/checks/<your-check>.test.ts`

Copy `test/checks/linked-issue.test.ts`. Call `run()` directly with `fakePr()` and `fakeReader()`:

```ts
const result = await titleLength.run(fakePr({ title: "Fix" }), { enabled: true, min_length: 10 }, fakeReader());
expect(result.passed).toBe(false);
```

Test passing, failing, and every edge case (empty text, exactly at the limit, unusual input).

## 5. Document and ship

- Add your check to the checks table in [configuration.md](configuration.md), with its options.
- `npm run all`, commit (without `dist/`), open the PR with `Closes #<issue>`.
