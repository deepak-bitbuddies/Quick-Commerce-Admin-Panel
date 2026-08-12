import type { TaxRatesListParams } from "../types/tax-rate"

/**
 * Centralized query key factory (per `Frontend/AGENTS.md` rule 18) — never
 * type `["tax-rates", ...]` by hand in a hook/component.
 */
export const taxRatesQueryKeys = {
  all: ["tax-rates"] as const,
  lists: () => [...taxRatesQueryKeys.all, "list"] as const,
  list: (params: TaxRatesListParams) =>
    [...taxRatesQueryKeys.lists(), params] as const,
  details: () => [...taxRatesQueryKeys.all, "detail"] as const,
  detail: (taxRateId: string) =>
    [...taxRatesQueryKeys.details(), taxRateId] as const,
}
