import { parse } from "yaml";
import { z } from "zod";
import { CHECKS } from "./checks/index.js";

// Strict objects: a typo in the config is an error, not a silently ignored key.
const ClaimsSchema = z.strictObject({
  enabled: z.boolean().default(true),
  max_per_user: z.number().int().min(1).max(50).default(2),
  blocked_labels: z.array(z.string()).default([]),
});

// Each check brings its own schema, so adding a check never means editing this file.
const ChecksSchema = z.strictObject({
  enabled: z.boolean().default(true),
  // Maintainers' own PRs are not gated by default.
  skip_maintainers: z.boolean().default(true),
  ...Object.fromEntries(CHECKS.map((c) => [c.id, c.config.prefault({})])),
});

const PrSizeSchema = z.strictObject({
  enabled: z.boolean().default(false),
});

const ConfigSchema = z.strictObject({
  // shadow = only report what would happen. The safe default until a maintainer opts in.
  mode: z.enum(["off", "shadow", "active"]).default("shadow"),
  claims: ClaimsSchema.prefault({}),
  checks: ChecksSchema.prefault({}),
  pr_size: PrSizeSchema.prefault({}),
});

export type Config = z.infer<typeof ConfigSchema>;
export type Mode = Config["mode"];

/** Parse the YAML text of the config file. `null` (no file) gives the defaults. */
export function parseConfig(text: string | null): Config {
  const raw = text === null ? {} : (parse(text) ?? {});
  const result = ConfigSchema.safeParse(raw);
  if (!result.success) {
    const problems = result.error.issues.map((i) => `${i.path.join(".") || "(root)"}: ${i.message}`).join("; ");
    throw new Error(`Invalid repoherd config: ${problems}`);
  }
  return result.data;
}
