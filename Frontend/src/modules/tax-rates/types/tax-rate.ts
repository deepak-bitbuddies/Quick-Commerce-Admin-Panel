import type { TaxRateStatus } from "../enums/tax-rate-status"

export interface TaxRate {
  id: string
  name: string
  sgst: number
  cgst: number
  igst: number
  cess: number
  description?: string
  status: TaxRateStatus
  // Delete/restore is orthogonal to status — a tax rate can be soft-deleted
  // regardless of its ACTIVE/INACTIVE value. Only meaningfully populated
  // when the list was fetched with `deleted: true` (see
  // TaxRatesListParams) — the default view never returns deleted tax rates
  // at all. Note: unlike `brands`, the backend's `TaxRateResponseDto` does
  // not expose a delete reason or a `deletedBy` — only `isDeleted`/
  // `deletedAt` (see `Backend/src/api/v1/admin/tax-rates/dto.ts` and
  // `mapper.ts`).
  isDeleted?: boolean
  deletedAt?: string
  createdAt: string
}

export interface CreateTaxRateInput {
  name: string
  sgst: number
  cgst: number
  igst: number
  cess?: number
  description?: string
}

export interface UpdateTaxRateInput {
  name?: string
  sgst?: number
  cgst?: number
  igst?: number
  cess?: number
  description?: string | null
}

export interface UpdateTaxRateStatusInput {
  status: TaxRateStatus
}

export interface TaxRatesListParams {
  search?: string
  status?: TaxRateStatus
  // true -> only soft-deleted tax rates (the "deleted" view, for Restore).
  // Omitted/false -> the default view, which never includes deleted tax
  // rates.
  deleted?: boolean
  page?: number
  pageSize?: number
}

export interface TaxRatesListMeta {
  total: number
  page: number
  pageSize: number
}

export interface TaxRatesListResult {
  nodes: TaxRate[]
  meta: TaxRatesListMeta
}
