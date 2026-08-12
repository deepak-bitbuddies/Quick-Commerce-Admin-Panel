import { api } from "@/lib/axios"
import type { TaxRateStatus } from "../enums/tax-rate-status"
import type {
  TaxRate,
  TaxRatesListParams,
  TaxRatesListResult,
  CreateTaxRateInput,
  UpdateTaxRateInput,
  UpdateTaxRateStatusInput,
} from "../types/tax-rate"

/**
 * Client-side calls against this app's own `/api/tax-rates*` Route Handlers
 * (see `src/app/api/tax-rates/`), which in turn call the real Fastify
 * backend server-side via `backendFetch`/`backendFetchWithMeta` — these are
 * `super_admin`-gated endpoints that need the caller's JWT, which only the
 * server-side proxy attaches (per `Frontend/AGENTS.md`'s backend response
 * contract).
 */
export async function getTaxRates(
  params: TaxRatesListParams = {}
): Promise<TaxRatesListResult> {
  const { data } = await api.get<{
    data: TaxRate[]
    // The backend's list handler names this field `limit`, not `pageSize`
    // (see `Backend/src/api/v1/admin/tax-rates/controller.ts`'s
    // `listTaxRatesHandler`) — unlike `brands`, which already returns
    // `pageSize`. Normalized to `pageSize` below so the rest of this module
    // stays consistent with `brands`' convention without relying on the
    // backend to rename its wire field.
    meta: { total: number; page: number; limit: number }
  }>("/tax-rates", { params })
  return {
    nodes: data.data,
    meta: {
      total: data.meta.total,
      page: data.meta.page,
      pageSize: data.meta.limit,
    },
  }
}

export async function getTaxRate(taxRateId: string): Promise<TaxRate> {
  const { data } = await api.get<{ data: TaxRate }>(`/tax-rates/${taxRateId}`)
  return data.data
}

export async function createTaxRate(input: CreateTaxRateInput): Promise<TaxRate> {
  const { data } = await api.post<{ data: TaxRate }>("/tax-rates", input)
  return data.data
}

export async function updateTaxRate(
  taxRateId: string,
  input: UpdateTaxRateInput
): Promise<TaxRate> {
  const { data } = await api.patch<{ data: TaxRate }>(
    `/tax-rates/${taxRateId}`,
    input
  )
  return data.data
}

export async function updateTaxRateStatus(
  taxRateId: string,
  input: UpdateTaxRateStatusInput
): Promise<TaxRate> {
  const { data } = await api.patch<{ data: TaxRate }>(
    `/tax-rates/${taxRateId}/status`,
    input
  )
  return data.data
}

// NOTE: unlike `deleteBrand`, the backend's single-delete handler for tax
// rates does not read/persist a `reason` at all (its handler never touches
// `request.query.reason`, and `deleteTaxRateRecord`/`deleteTaxRate` in the
// repository take no reason parameter — see
// `Backend/src/api/v1/admin/tax-rates/controller.ts` and `repository.ts`).
// The proxy route still forwards `?reason=`, so it's sent here for wire
// consistency with `brands` and to be a no-op no-cost forward-compat hook,
// but it currently has no effect server-side. Flagged back to the API
// Contract Engineer — see this task's final report.
export async function deleteTaxRate(taxRateId: string, reason?: string): Promise<void> {
  await api.delete(`/tax-rates/${taxRateId}`, { params: { reason } })
}

export async function restoreTaxRate(taxRateId: string): Promise<TaxRate> {
  const { data } = await api.post<{ data: TaxRate }>(`/tax-rates/${taxRateId}/restore`)
  return data.data
}

// NOTE: same caveat as `deleteTaxRate` above — the backend's
// `bulkDeleteSchema` for tax rates has no `reason` field (unlike brands'),
// so an unrecognized `reason` key is silently stripped by zod before it
// reaches the service/repository layer. Sent here for parity/forward-compat
// only; has no effect server-side today.
export async function bulkDeleteTaxRates(
  ids: string[],
  reason?: string
): Promise<void> {
  await api.post("/tax-rates/bulk-delete", { ids, reason })
}

export async function bulkStatusTaxRates(
  ids: string[],
  status: TaxRateStatus
): Promise<void> {
  await api.post("/tax-rates/bulk-status", { ids, status })
}
