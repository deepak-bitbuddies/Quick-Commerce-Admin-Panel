import { Types } from "mongoose"
import { CampaignModel, type ICampaignDocument } from "./model.js"
import { CampaignStatus } from "./enums.js"
import type { CampaignListQueryDto } from "./dto.ts"

export async function createCampaign(data: Partial<ICampaignDocument>): Promise<ICampaignDocument> {
  const campaign = new CampaignModel(data)
  return await campaign.save()
}

export async function findCampaignById(id: string): Promise<ICampaignDocument | null> {
  if (!Types.ObjectId.isValid(id)) return null
  return await CampaignModel.findOne({ _id: id, deletedAt: null }).populate("offerIds").exec()
}

export async function findCampaignBySlug(slug: string): Promise<ICampaignDocument | null> {
  return await CampaignModel.findOne({ slug, deletedAt: null }).exec()
}

export async function updateCampaign(
  id: string,
  data: Partial<ICampaignDocument>,
): Promise<ICampaignDocument | null> {
  if (!Types.ObjectId.isValid(id)) return null
  return await CampaignModel.findOneAndUpdate({ _id: id, deletedAt: null }, { $set: data }, { new: true }).exec()
}

export async function softDeleteCampaign(id: string): Promise<ICampaignDocument | null> {
  if (!Types.ObjectId.isValid(id)) return null
  return await CampaignModel.findOneAndUpdate(
    { _id: id, deletedAt: null },
    { $set: { deletedAt: new Date(), status: CampaignStatus.ARCHIVED } },
    { new: true },
  ).exec()
}

export async function restoreCampaign(id: string): Promise<ICampaignDocument | null> {
  if (!Types.ObjectId.isValid(id)) return null
  return await CampaignModel.findOneAndUpdate(
    { _id: id },
    { $set: { deletedAt: null, status: CampaignStatus.DRAFT } },
    { new: true },
  ).exec()
}

export async function permanentlyDeleteCampaign(id: string): Promise<boolean> {
  if (!Types.ObjectId.isValid(id)) return false
  const res = await CampaignModel.deleteOne({ _id: id }).exec()
  return res.deletedCount > 0
}

export async function findPaginatedCampaigns(params: CampaignListQueryDto): Promise<{
  campaigns: ICampaignDocument[]
  total: number
}> {
  const page = params.page && params.page > 0 ? params.page : 1
  const limit = params.limit && params.limit > 0 ? params.limit : 10
  const skip = (page - 1) * limit

  const filter: Record<string, any> = {}

  if (params.status === CampaignStatus.ARCHIVED || params.deleted === true) {
    filter.$or = [{ status: CampaignStatus.ARCHIVED }, { deletedAt: { $ne: null } }]
  } else {
    filter.deletedAt = null
    if (params.status) {
      filter.status = params.status
    } else {
      filter.status = { $ne: CampaignStatus.ARCHIVED }
    }
  }

  if (params.search && params.search.trim()) {
    const searchRegex = new RegExp(params.search.trim(), "i")
    const searchConditions = [
      { name: searchRegex },
      { slug: searchRegex },
      { shortDescription: searchRegex },
      { "content.headline": searchRegex },
      { adminNotes: searchRegex },
    ]
    if (filter.$or) {
      filter.$and = [{ $or: filter.$or }, { $or: searchConditions }]
      delete filter.$or
    } else {
      filter.$or = searchConditions
    }
  }

  if (params.type) {
    filter.type = params.type
  }

  const sortField = params.sortBy || "createdAt"
  const sortOrder = params.sortOrder === "asc" ? 1 : -1

  const [campaigns, total] = await Promise.all([
    CampaignModel.find(filter)
      .populate("offerIds")
      .sort({ [sortField]: sortOrder })
      .skip(skip)
      .limit(limit)
      .exec(),
    CampaignModel.countDocuments(filter).exec(),
  ])

  return { campaigns, total }
}

export async function findActiveCampaigns(): Promise<ICampaignDocument[]> {
  const now = new Date()
  return await CampaignModel.find({
    deletedAt: null,
    status: { $nin: [CampaignStatus.PAUSED, CampaignStatus.DRAFT] },
    startAt: { $lte: now },
    endAt: { $gte: now },
  })
    .populate("offerIds")
    .sort({ priority: -1, createdAt: -1 })
    .exec()
}
