import { TaxRateModel, type TaxRateDocument } from "./model.js"
import { TaxRateStatus } from "./enums.js"
import { DEFAULT_PAGE_SIZE } from "./constants.js"
import { escapeRegExp } from "../../../../shared/utils/regex.js"

export interface CreateTaxRateInput {
  name: string
  normalizedName: string
  sgst: number
  cgst: number
  igst: number
  cess?: number
  description?: string
  createdBy?: string
}

export async function createTaxRate(
  input: CreateTaxRateInput,
): Promise<TaxRateDocument> {
  return TaxRateModel.create({
    ...input,
    cess: input.cess ?? 0,
    status: TaxRateStatus.ACTIVE,
    isDeleted: false,
  })
}

export async function findTaxRateById(
  id: string,
): Promise<TaxRateDocument | null> {
  return TaxRateModel.findOne({ _id: id, isDeleted: { $ne: true } }).lean()
}

export async function findTaxRateByNormalizedName(
  normalizedName: string,
): Promise<TaxRateDocument | null> {
  return TaxRateModel.findOne({
    normalizedName,
    isDeleted: { $ne: true },
  }).lean()
}

export interface ListTaxRatesOptions {
  search?: string
  status?: string
  deleted?: boolean
  page?: number
  pageSize?: number
}

export async function listTaxRates(
  options: ListTaxRatesOptions = {},
): Promise<{ taxRates: TaxRateDocument[]; total: number }> {
  const page = options.page ?? 1
  const pageSize = options.pageSize ?? DEFAULT_PAGE_SIZE
  const filter: Record<string, unknown> = options.deleted
    ? { isDeleted: true }
    : { isDeleted: { $ne: true } }

  if (options.status) {
    filter.status = options.status.toUpperCase()
  }
  if (options.search) {
    filter.name = { $regex: escapeRegExp(options.search), $options: "i" }
  }

  const [taxRates, total] = await Promise.all([
    TaxRateModel.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * pageSize)
      .limit(pageSize)
      .lean(),
    TaxRateModel.countDocuments(filter),
  ])

  return { taxRates, total }
}

export interface UpdateTaxRateInput {
  name?: string
  normalizedName?: string
  sgst?: number
  cgst?: number
  igst?: number
  cess?: number
  description?: string | null
  updatedBy?: string
}

export async function updateTaxRate(
  id: string,
  input: UpdateTaxRateInput,
): Promise<TaxRateDocument | null> {
  const set: Record<string, unknown> = {}
  const unset: Record<string, ""> = {}

  for (const [key, value] of Object.entries(input)) {
    if (value === undefined) continue
    if (value === null) {
      unset[key] = ""
    } else {
      set[key] = value
    }
  }

  const update: Record<string, unknown> = {}
  if (Object.keys(set).length > 0) update.$set = set
  if (Object.keys(unset).length > 0) update.$unset = unset

  return TaxRateModel.findOneAndUpdate(
    { _id: id, isDeleted: { $ne: true } },
    update,
    { new: true },
  ).lean()
}

export async function setTaxRateStatus(
  id: string,
  status: string,
  updatedBy?: string,
): Promise<TaxRateDocument | null> {
  return TaxRateModel.findOneAndUpdate(
    { _id: id, isDeleted: { $ne: true } },
    { $set: { status: status.toUpperCase(), updatedBy } },
    { new: true },
  ).lean()
}

export async function deleteTaxRate(
  id: string,
  deleter?: string,
): Promise<TaxRateDocument | null> {
  return TaxRateModel.findOneAndUpdate(
    { _id: id, isDeleted: { $ne: true } },
    {
      $set: {
        isDeleted: true,
        deletedAt: new Date(),
        deletedBy: deleter || null,
      },
    },
    { new: true },
  ).lean()
}

export async function restoreTaxRate(
  id: string,
  updater: string,
): Promise<TaxRateDocument | null> {
  return TaxRateModel.findOneAndUpdate(
    { _id: id, isDeleted: true },
    {
      $set: {
        isDeleted: false,
        deletedAt: null,
        deletedBy: null,
        updatedBy: updater,
      },
    },
    { new: true },
  ).lean()
}

export async function bulkDeleteTaxRates(
  ids: string[],
  deletedBy: string,
): Promise<void> {
  await TaxRateModel.updateMany(
    { _id: { $in: ids }, isDeleted: { $ne: true } },
    {
      $set: {
        isDeleted: true,
        deletedAt: new Date(),
        deletedBy,
      },
    },
  )
}

export async function bulkStatusUpdateTaxRates(
  ids: string[],
  status: string,
  updatedBy: string,
): Promise<void> {
  await TaxRateModel.updateMany(
    { _id: { $in: ids }, isDeleted: { $ne: true } },
    {
      $set: {
        status: status.toUpperCase(),
        updatedBy,
      },
    },
  )
}
