import type { z } from "zod";
import type { Reader } from "../github.js";

/** The pull request facts every check can use, taken from the event. */
export interface PullRequest {
  number: number;
  title: string;
  body: string;
  author: string;
  /** Owner, member or collaborator of the repository. */
  authorIsMaintainer: boolean;
  headSha: string;
  /** Lines added plus lines deleted. */
  changedLines: number;
}

export interface CheckResult {
  passed: boolean;
  /** One line shown in the summary comment. On failure, say how to fix it. */
  message: string;
}

/**
 * A pull request check. One file per check in src/checks/, registered in src/checks/index.ts.
 * `config` is the check's own block under `checks.<id>` in .github/repoherd.yml.
 */
export interface Check<C extends { enabled: boolean } = { enabled: boolean }> {
  /** snake_case; also the config key. */
  id: string;
  /** Short, human name for the summary table. */
  title: string;
  config: z.ZodType<C>;
  run(pr: PullRequest, config: C, reader: Reader): Promise<CheckResult>;
}

/** Helper that keeps each check's config type tied to its run function. */
export const defineCheck = <C extends { enabled: boolean }>(check: Check<C>): Check<C> => check;
