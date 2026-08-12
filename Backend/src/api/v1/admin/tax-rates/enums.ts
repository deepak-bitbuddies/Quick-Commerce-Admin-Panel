export const TaxRateStatus = {
  ACTIVE: "ACTIVE",
  INACTIVE: "INACTIVE",
} as const
export type TaxRateStatus = (typeof TaxRateStatus)[keyof typeof TaxRateStatus]
