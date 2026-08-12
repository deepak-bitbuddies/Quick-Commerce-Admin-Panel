/**
 * Mirrors the confirmed live contract of `Backend`'s
 * `/api/v1/admin/tax-rates` router (`super_admin`-only) — see
 * `Backend/src/api/v1/admin/tax-rates/enums.ts`.
 */
export type TaxRateStatus = "ACTIVE" | "INACTIVE"

export const TAX_RATE_STATUSES: TaxRateStatus[] = ["ACTIVE", "INACTIVE"]
