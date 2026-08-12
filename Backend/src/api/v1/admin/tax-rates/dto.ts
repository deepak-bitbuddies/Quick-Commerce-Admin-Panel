import type { z } from "zod"

import type { TaxRateStatus } from "./enums.js"
import type {
  createTaxRateSchema,
  updateTaxRateSchema,
  listTaxRatesQuerySchema,
  setStatusBodySchema,
  bulkDeleteSchema,
  bulkStatusSchema,
} from "./schema.js"

export type CreateTaxRateDto = z.infer<typeof createTaxRateSchema>
export type UpdateTaxRateDto = z.infer<typeof updateTaxRateSchema>
export type ListTaxRatesQueryDto = z.infer<typeof listTaxRatesQuerySchema>
export type SetTaxRateStatusDto = z.infer<typeof setStatusBodySchema>
export type BulkDeleteTaxRatesDto = z.infer<typeof bulkDeleteSchema>
export type BulkStatusTaxRatesDto = z.infer<typeof bulkStatusSchema>

export interface TaxRateResponseDto {
  id: string
  name: string
  sgst: number
  cgst: number
  igst: number
  cess: number
  description?: string
  status: TaxRateStatus
  // Delete/restore is orthogonal to status (see repository.ts) — the UI
  // needs isDeleted directly to know when a row is only reachable via the
  // `deleted=true` list view and should show Restore instead of Edit/
  // Delete/Activate/Deactivate.
  isDeleted: boolean
  deletedAt?: Date
  createdAt: Date
}
