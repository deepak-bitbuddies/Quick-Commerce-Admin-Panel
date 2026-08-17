import { OfferModel, type IOfferDocument } from "./model.js"
import type { OfferListQueryDto } from "./dto.js"
import { CampaignStatus } from "../campaigns/enums.js"

export async function findOfferById(id: string): Promise<IOfferDocument | null> {
  return await OfferModel.findById(id)
}

export async function findOfferBySlug(slug: string): Promise<IOfferDocument | null> {
  return await OfferModel.findOne({ slug })
}

export async function createOfferRecord(
  data: Partial<IOfferDocument>,
): Promise<IOfferDocument> {
  const doc = new OfferModel(data)
  return await doc.save()
}

export async function updateOfferRecord(
  id: string,
  data: Partial<IOfferDocument>,
): Promise<IOfferDocument | null> {
  return await OfferModel.findByIdAndUpdate(id, data, { new: true })
}

export async function softDeleteOfferRecord(id: string): Promise<IOfferDocument | null> {
  return await OfferModel.findByIdAndUpdate(
    id,
    { $set: { deletedAt: new Date(), status: CampaignStatus.ARCHIVED } },
    { new: true },
  )
}

export async function restoreOfferRecord(id: string): Promise<IOfferDocument | null> {
  return await OfferModel.findByIdAndUpdate(
    id,
    { $set: { deletedAt: null, status: CampaignStatus.DRAFT } },
    { new: true },
  )
}

export async function permanentlyDeleteOfferRecord(id: string): Promise<boolean> {
  const res = await OfferModel.deleteOne({ _id: id })
  return res.deletedCount > 0
}

export async function deleteOfferRecord(id: string): Promise<IOfferDocument | null> {
  return await softDeleteOfferRecord(id)
}

export async function findPaginatedOffers(params: OfferListQueryDto) {
  const page = params.page || 1
  const limit = params.limit || 10
  const skip = (page - 1) * limit

  const query: any = {}

  if (params.status === CampaignStatus.ARCHIVED || params.deleted === true) {
    query.$or = [{ status: CampaignStatus.ARCHIVED }, { deletedAt: { $ne: null } }]
  } else {
    query.deletedAt = null
    if (params.status) {
      query.status = params.status
    } else {
      query.status = { $ne: CampaignStatus.ARCHIVED }
    }
  }

  if (params.search) {
    const searchConditions = [
      { name: { $regex: params.search, $options: "i" } },
      { "promoCode.code": { $regex: params.search, $options: "i" } },
    ]
    if (query.$or) {
      query.$and = [{ $or: query.$or }, { $or: searchConditions }]
      delete query.$or
    } else {
      query.$or = searchConditions
    }
  }

  if (params.offerType) {
    query.offerType = params.offerType
  }

  const sort: any = {}
  const sortBy = params.sortBy || "createdAt"
  const sortOrder = params.sortOrder === "asc" ? 1 : -1
  sort[sortBy] = sortOrder

  const [docs, total] = await Promise.all([
    OfferModel.find(query).sort(sort).skip(skip).limit(limit),
    OfferModel.countDocuments(query),
  ])

  return {
    offers: docs,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  }
}
