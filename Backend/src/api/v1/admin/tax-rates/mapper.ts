import type { TaxRateDocument } from "./model.js"
import type { TaxRateResponseDto } from "./dto.js"
import type { TaxRateStatus } from "./enums.js"

/** Maps a raw Mongo tax-rate document to the public response shape — never
 * leaks normalizedName, __v, or the raw ObjectId. */
export function toTaxRateResponseDto(taxRate: TaxRateDocument): TaxRateResponseDto {
  return {
    id: String(taxRate._id),
    name: taxRate.name,
    sgst: taxRate.sgst,
    cgst: taxRate.cgst,
    igst: taxRate.igst,
    cess: taxRate.cess,
    description: taxRate.description ?? undefined,
    status: (taxRate.status ? taxRate.status.toUpperCase() : "ACTIVE") as TaxRateStatus,
    isDeleted: taxRate.isDeleted ?? false,
    deletedAt: taxRate.deletedAt ?? undefined,
    createdAt: taxRate.createdAt,
  }
}
