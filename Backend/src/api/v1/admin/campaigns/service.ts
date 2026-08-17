import { Types } from "mongoose"
import {
  createCampaign,
  findCampaignById,
  findCampaignBySlug,
  updateCampaign,
  softDeleteCampaign,
  restoreCampaign,
  permanentlyDeleteCampaign,
  findPaginatedCampaigns,
  findActiveCampaigns,
} from "./repository.js"
import type { ICampaignDocument } from "./model.js"
import type {
  CreateCampaignDto,
  UpdateCampaignDto,
  CampaignListQueryDto,
} from "./dto.ts"
import { CampaignStatus, ApplicabilityType, DiscountType } from "./enums.js"
import { NotFoundError } from "../../../../shared/errors/index.js"

function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
}

export async function createCampaignRecord(
  dto: CreateCampaignDto,
  userId: string,
): Promise<ICampaignDocument> {
  const baseSlug = generateSlug(dto.name)
  let slug = baseSlug
  let counter = 1

  while (await findCampaignBySlug(slug)) {
    slug = `${baseSlug}-${counter}`
    counter++
  }

  const categoryObjectIds = (dto.applicability?.categoryIds || [])
    .filter((id) => id && Types.ObjectId.isValid(id))
    .map((id) => new Types.ObjectId(id))

  const productObjectIds = (dto.applicability?.productIds || [])
    .filter((id) => id && Types.ObjectId.isValid(id))
    .map((id) => new Types.ObjectId(id))

  const freeProductObjectId =
    dto.discountConfig?.freeProductId && Types.ObjectId.isValid(dto.discountConfig.freeProductId)
      ? new Types.ObjectId(dto.discountConfig.freeProductId)
      : undefined

  const offerObjectIds = (dto.offerIds || [])
    .filter((id) => id && Types.ObjectId.isValid(id))
    .map((id) => new Types.ObjectId(id))

  const payload: Partial<ICampaignDocument> = {
    ...dto,
    slug,
    startAt: new Date(dto.startAt),
    endAt: new Date(dto.endAt),
    applicability: {
      type: dto.applicability.type,
      categoryIds: categoryObjectIds as any,
      productIds: productObjectIds as any,
    },
    discountConfig: {
      ...dto.discountConfig,
      freeProductId: freeProductObjectId as any,
    },
    offerIds: offerObjectIds as any,
    createdBy: userId,
  }

  const created = await createCampaign(payload)
  await created.populate("offerIds")
  return created
}

export async function getCampaignById(id: string): Promise<ICampaignDocument> {
  const campaign = await findCampaignById(id)
  if (!campaign) {
    throw new NotFoundError("Campaign not found")
  }
  return campaign
}

export async function getCampaigns(params: CampaignListQueryDto) {
  return await findPaginatedCampaigns(params)
}

export async function updateCampaignRecord(
  id: string,
  dto: UpdateCampaignDto,
  userId: string,
): Promise<ICampaignDocument> {
  const existing = await getCampaignById(id)

  let slug = existing.slug
  if (dto.name && dto.name !== existing.name) {
    const baseSlug = generateSlug(dto.name)
    slug = baseSlug
    let counter = 1
    while (true) {
      const match = await findCampaignBySlug(slug)
      if (!match || match._id.toString() === id) break
      slug = `${baseSlug}-${counter}`
      counter++
    }
  }

  const payload: Partial<ICampaignDocument> = {
    ...dto,
    slug,
    updatedBy: userId,
  } as any

  if (dto.startAt) payload.startAt = new Date(dto.startAt)
  if (dto.endAt) payload.endAt = new Date(dto.endAt)

  if (dto.offerIds) {
    payload.offerIds = (dto.offerIds || [])
      .filter((offId) => offId && Types.ObjectId.isValid(offId))
      .map((offId) => new Types.ObjectId(offId)) as any
  }

  if (dto.applicability) {
    payload.applicability = {
      type: dto.applicability.type,
      categoryIds: (dto.applicability.categoryIds || [])
        .filter((catId) => catId && Types.ObjectId.isValid(catId))
        .map((catId) => new Types.ObjectId(catId)) as any,
      productIds: (dto.applicability.productIds || [])
        .filter((pId) => pId && Types.ObjectId.isValid(pId))
        .map((pId) => new Types.ObjectId(pId)) as any,
    }
  }

  if (dto.discountConfig) {
    payload.discountConfig = {
      ...dto.discountConfig,
      freeProductId:
        dto.discountConfig.freeProductId && Types.ObjectId.isValid(dto.discountConfig.freeProductId)
          ? (new Types.ObjectId(dto.discountConfig.freeProductId) as any)
          : undefined,
    }
  }

  const updated = await updateCampaign(id, payload)
  if (!updated) {
    throw new NotFoundError("Campaign update failed")
  }
  await updated.populate("offerIds")
  return updated
}

export async function setCampaignStatus(
  id: string,
  status: CampaignStatus,
  userId: string,
): Promise<ICampaignDocument> {
  const campaign = await getCampaignById(id)
  campaign.status = status
  campaign.updatedBy = userId
  return await campaign.save()
}

export async function deleteCampaignRecord(id: string): Promise<ICampaignDocument> {
  const deleted = await softDeleteCampaign(id)
  if (!deleted) {
    throw new NotFoundError("Campaign not found or already deleted")
  }
  return deleted
}

export async function restoreCampaignRecord(id: string): Promise<ICampaignDocument> {
  const restored = await restoreCampaign(id)
  if (!restored) {
    throw new NotFoundError("Campaign not found")
  }
  return restored
}

export async function permanentDeleteCampaignRecord(id: string): Promise<boolean> {
  const deleted = await permanentlyDeleteCampaign(id)
  if (!deleted) {
    throw new NotFoundError("Campaign not found")
  }
  return true
}

export async function duplicateCampaignRecord(id: string, userId: string): Promise<ICampaignDocument> {
  const existing = await getCampaignById(id)

  const copyName = `${existing.name} (Copy)`
  const baseSlug = generateSlug(copyName)
  let slug = baseSlug
  let counter = 1
  while (await findCampaignBySlug(slug)) {
    slug = `${baseSlug}-${counter}`
    counter++
  }

  const payload: Partial<ICampaignDocument> = {
    name: copyName,
    slug,
    type: existing.type,
    shortDescription: existing.shortDescription,
    fullDescription: existing.fullDescription,
    adminNotes: existing.adminNotes,
    status: CampaignStatus.DRAFT,
    startAt: existing.startAt,
    endAt: existing.endAt,
    timezone: existing.timezone,
    recurrence: existing.recurrence,
    priority: existing.priority,
    allowStacking: existing.allowStacking,
    applicability: existing.applicability,
    discountConfig: existing.discountConfig,
    content: existing.content,
    theme: existing.theme,
    createdBy: userId,
  }

  return await createCampaign(payload)
}

export async function getActiveCampaignsList(): Promise<ICampaignDocument[]> {
  return await findActiveCampaigns()
}

/**
 * Price & Campaign Evaluation Engine
 */
export async function evaluateProductDiscount(
  productId: string,
  categoryId: string | undefined,
  originalPrice: number,
  quantity = 1,
) {
  const activeCampaigns = await findActiveCampaigns()
  let bestDiscountAmount = 0
  let appliedCampaign: ICampaignDocument | null = null

  for (const campaign of activeCampaigns) {
    const { applicability, discountConfig } = campaign

    // Check targeting match
    let matches = false
    if (applicability.type === ApplicabilityType.ENTIRE_STORE) {
      matches = true
    } else if (
      applicability.type === ApplicabilityType.SELECTED_CATEGORIES &&
      categoryId &&
      applicability.categoryIds.some((id) => id.toString() === categoryId)
    ) {
      matches = true
    } else if (
      applicability.type === ApplicabilityType.SELECTED_PRODUCTS &&
      applicability.productIds.some((id) => id.toString() === productId)
    ) {
      matches = true
    }

    if (!matches) continue

    // Check quantity thresholds
    if (discountConfig.minQuantity && quantity < discountConfig.minQuantity) continue
    if (discountConfig.maxQuantity && quantity > discountConfig.maxQuantity) continue

    // Calculate discount amount
    let discount = 0
    if (discountConfig.discountType === DiscountType.PERCENTAGE) {
      const pct = discountConfig.discountPercentage || 0
      discount = (originalPrice * pct) / 100
      if (discountConfig.maxDiscountAmount && discount > discountConfig.maxDiscountAmount) {
        discount = discountConfig.maxDiscountAmount
      }
    } else if (discountConfig.discountType === DiscountType.FLAT) {
      discount = discountConfig.flatDiscountAmount || 0
      if (discount > originalPrice) discount = originalPrice
    }

    if (discount > bestDiscountAmount) {
      bestDiscountAmount = discount
      appliedCampaign = campaign
    }
  }

  const finalPrice = Math.max(0, originalPrice - bestDiscountAmount)

  return {
    productId,
    originalPrice,
    discountAmount: Math.round(bestDiscountAmount * 100) / 100,
    finalPrice: Math.round(finalPrice * 100) / 100,
    appliedCampaign: appliedCampaign
      ? {
          id: appliedCampaign._id.toString(),
          name: appliedCampaign.name,
        }
      : null,
  }
}

export async function linkOfferToCampaign(
  campaignId: string,
  offerId: string,
  userId: string,
): Promise<ICampaignDocument> {
  const campaign = await getCampaignById(campaignId)
  if (!Types.ObjectId.isValid(offerId)) {
    throw new NotFoundError("Invalid Offer ID")
  }

  const offerObjectId = new Types.ObjectId(offerId)
  const existingOfferIds = campaign.offerIds || []
  if (!existingOfferIds.some((id: any) => (id._id ? id._id.toString() : id.toString()) === offerId)) {
    existingOfferIds.push(offerObjectId)
  }

  const updated = await updateCampaign(
    campaignId,
    { offerIds: existingOfferIds, updatedBy: userId },
  )
  if (!updated) {
    throw new NotFoundError("Campaign update failed")
  }
  await updated.populate("offerIds")
  return updated
}

export async function unlinkOfferFromCampaign(
  campaignId: string,
  offerId: string,
  userId: string,
): Promise<ICampaignDocument> {
  const campaign = await getCampaignById(campaignId)
  const existingOfferIds = (campaign.offerIds || []).filter(
    (id: any) => (id._id ? id._id.toString() : id.toString()) !== offerId,
  )

  const updated = await updateCampaign(
    campaignId,
    { offerIds: existingOfferIds, updatedBy: userId },
  )
  if (!updated) {
    throw new NotFoundError("Campaign update failed")
  }
  await updated.populate("offerIds")
  return updated
}
