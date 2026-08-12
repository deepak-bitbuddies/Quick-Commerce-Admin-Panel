/**
 * Mirrors `Backend/src/api/v1/admin/badges/enums.ts`'s `BadgeStatus`
 * (ACTIVE/INACTIVE). `DELETED` is additionally kept here because the
 * existing frontend badge dialog already treats a badge's status as
 * possibly `"deleted"` (see `BadgeDialog`'s edit-sync effect) — preserved
 * as-is rather than dropped in this refactor.
 */
export enum BadgeStatus {
  ACTIVE = "active",
  INACTIVE = "inactive",
  DELETED = "deleted",
}
