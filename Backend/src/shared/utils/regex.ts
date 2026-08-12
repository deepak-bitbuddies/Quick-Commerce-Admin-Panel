/** Escapes regex metacharacters so user input can never be interpreted as
 * part of the pattern — mitigates ReDoS from adversarial search strings
 * (Security review finding). Shared across modules that build a
 * case-insensitive `$regex` search filter (see e.g. `brands/repository.ts`,
 * `tax-rates/repository.ts`). */
export function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
}
