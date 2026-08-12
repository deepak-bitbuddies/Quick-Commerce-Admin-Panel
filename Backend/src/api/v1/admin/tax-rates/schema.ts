import { z } from "zod"

import { TaxRateStatus } from "./enums.js"

const objectIdRegex = /^[0-9a-fA-F]{24}$/

const statusSchema = z.enum([TaxRateStatus.ACTIVE, TaxRateStatus.INACTIVE])

// Status is intentionally NOT accepted here — matching `brands/schema.ts`,
// a tax rate is always created ACTIVE (see repository.ts) and status is
// only ever changed via the dedicated status/bulk-status endpoints below.
export const createTaxRateSchema = z.object({
  name: z.string().min(1, "Name is required"),
  sgst: z.number().nonnegative("SGST must be non-negative").max(100, "SGST cannot exceed 100"),
  cgst: z.number().nonnegative("CGST must be non-negative").max(100, "CGST cannot exceed 100"),
  igst: z.number().nonnegative("IGST must be non-negative").max(100, "IGST cannot exceed 100"),
  cess: z.number().nonnegative("Cess must be non-negative").max(100, "Cess cannot exceed 100").default(0),
  description: z.string().optional(),
})

export const updateTaxRateSchema = z.object({
  name: z.string().min(1).optional(),
  sgst: z.number().nonnegative().max(100).optional(),
  cgst: z.number().nonnegative().max(100).optional(),
  igst: z.number().nonnegative().max(100).optional(),
  cess: z.number().nonnegative().max(100).optional(),
  description: z.string().nullable().optional(),
})

export const listTaxRatesQuerySchema = z.object({
  // Capped to bound the cost of the case-insensitive regex scan in
  // repository.ts's listTaxRates — see the escaping there for the matching
  // ReDoS mitigation (Security review finding).
  search: z.string().min(1).max(100).optional(),
  status: statusSchema.optional(),
  // Default (omitted/false) view excludes soft-deleted tax rates, as
  // before. `deleted=true` flips to showing ONLY soft-deleted tax rates —
  // the one and only way a deleted tax rate becomes visible/restorable.
  deleted: z.coerce.boolean().optional(),
  page: z.coerce.number().int().positive().optional(),
  pageSize: z.coerce.number().int().positive().max(100).optional(),
})

// A 24-char hex string is the only shape Mongo's default ObjectId accepts —
// rejecting anything else here as a clean 400 (ValidationError) prevents an
// uncaught Mongoose CastError from reaching the global handler as a generic
// 500 (Testing review finding).
export const taxRateIdParamsSchema = z.object({
  taxRateId: z.string().regex(objectIdRegex, "Invalid tax rate id format"),
})

export const setStatusBodySchema = z.object({
  status: statusSchema,
})

export const bulkDeleteSchema = z.object({
  ids: z.array(z.string().regex(objectIdRegex, "Invalid tax rate id")),
})

export const bulkStatusSchema = z.object({
  ids: z.array(z.string().regex(objectIdRegex, "Invalid tax rate id")),
  status: statusSchema,
})
