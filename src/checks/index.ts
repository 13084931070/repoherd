import { linkedIssue } from "./linked-issue.js";
import type { Check } from "./types.js";

/**
 * Every pull request check, in the order they appear in the summary comment.
 * To add one: create src/checks/<name>.ts with defineCheck(), then add it here.
 */
export const CHECKS: Check<any>[] = [linkedIssue];
