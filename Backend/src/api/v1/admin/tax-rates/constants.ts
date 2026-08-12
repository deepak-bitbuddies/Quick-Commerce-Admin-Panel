// Preserved at 10 to match this module's existing, already-tested list
// endpoint behavior (a caller omitting `pageSize` has always received 10
// rows). This intentionally differs from `brands/repository.ts`'s default
// of 20 — the audit flagged the *lack of a named constant*, not the value
// itself, and changing the value would be an externally-visible behavior
// change outside this remediation's non-negotiables. Flagged upstream for a
// deliberate, explicit decision on whether to harmonize the value later.
export const DEFAULT_PAGE_SIZE = 10
