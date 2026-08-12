import {
  createTaxRate,
  findTaxRateById,
  findTaxRateByNormalizedName,
  listTaxRates,
  updateTaxRate,
  setTaxRateStatus,
  deleteTaxRate,
  restoreTaxRate,
  bulkDeleteTaxRates,
  bulkStatusUpdateTaxRates,
  type ListTaxRatesOptions,
} from "./repository.js"
import type { TaxRateDocument } from "./model.js"
import { NotFoundError, ConflictError } from "../../../../shared/errors/index.js"
import type { CreateTaxRateDto, UpdateTaxRateDto } from "./dto.js"

export async function createTaxRateRecord(
  input: CreateTaxRateDto,
  creator?: string,
): Promise<TaxRateDocument> {
  const normalizedName = input.name.toLowerCase().trim()
  const existing = await findTaxRateByNormalizedName(normalizedName)
  if (existing) {
    throw new ConflictError("A tax rate with this name already exists")
  }

  return createTaxRate({
    name: input.name.trim(),
    normalizedName,
    sgst: input.sgst,
    cgst: input.cgst,
    igst: input.igst,
    cess: input.cess ?? 0,
    description: input.description,
    createdBy: creator,
  })
}

export async function getTaxRates(
  options: ListTaxRatesOptions,
): Promise<{ taxRates: TaxRateDocument[]; total: number }> {
  return listTaxRates(options)
}

export async function getTaxRateById(taxRateId: string): Promise<TaxRateDocument> {
  const taxRate = await findTaxRateById(taxRateId)
  if (!taxRate) {
    throw new NotFoundError("Tax rate not found")
  }
  return taxRate
}

export async function updateTaxRateRecord(
  taxRateId: string,
  input: UpdateTaxRateDto,
  updater?: string,
): Promise<TaxRateDocument> {
  const taxRate = await getTaxRateById(taxRateId)

  let normalizedName: string | undefined
  if (input.name) {
    normalizedName = input.name.toLowerCase().trim()
    const existing = await findTaxRateByNormalizedName(normalizedName)
    if (existing && String(existing._id) !== String(taxRate._id)) {
      throw new ConflictError("A tax rate with this name already exists")
    }
  }

  const updated = await updateTaxRate(taxRateId, {
    name: input.name?.trim(),
    normalizedName,
    sgst: input.sgst,
    cgst: input.cgst,
    igst: input.igst,
    cess: input.cess,
    description:
      input.description === null ? null : input.description?.trim(),
    updatedBy: updater,
  })
  if (!updated) {
    throw new NotFoundError("Tax rate not found")
  }
  return updated
}

export async function updateTaxRateActiveStatus(
  taxRateId: string,
  status: string,
  updatedBy?: string,
): Promise<TaxRateDocument> {
  const taxRate = await setTaxRateStatus(taxRateId, status, updatedBy)
  if (!taxRate) {
    throw new NotFoundError("Tax rate not found")
  }
  return taxRate
}

export async function deleteTaxRateRecord(
  taxRateId: string,
  deleter?: string,
): Promise<void> {
  await getTaxRateById(taxRateId) // Will throw NotFoundError if not found
  const deleted = await deleteTaxRate(taxRateId, deleter)
  if (!deleted) {
    throw new NotFoundError("Tax rate not found")
  }
}

export async function restoreTaxRateRecord(
  taxRateId: string,
  updater: string,
): Promise<TaxRateDocument> {
  const taxRate = await restoreTaxRate(taxRateId, updater)
  if (!taxRate) {
    throw new NotFoundError("Tax rate not found")
  }
  return taxRate
}

export async function executeBulkDeleteTaxRates(
  ids: string[],
  deletedBy: string,
): Promise<void> {
  await bulkDeleteTaxRates(ids, deletedBy)
}

export async function executeBulkStatusUpdateTaxRates(
  ids: string[],
  status: string,
  updatedBy: string,
): Promise<void> {
  await bulkStatusUpdateTaxRates(ids, status, updatedBy)
}
