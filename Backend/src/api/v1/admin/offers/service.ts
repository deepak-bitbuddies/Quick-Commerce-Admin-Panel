import { Types } from "mongoose"
import { NotFoundError } from "../../../../shared/errors/index.js"
import { CampaignStatus } from "../campaigns/enums.js"
import {
  findOfferById,
  findOfferBySlug,
  createOfferRecord,
  updateOfferRecord,
  deleteOfferRecord,
  restoreOfferRecord,
  permanentlyDeleteOfferRecord,
  findPaginatedOffers,
} from "./repository.js"
import { mapOfferDocumentToDto } from "./mapper.js"
import type {
  CreateOfferDto,
  UpdateOfferDto,
  OfferResponseDto,
  OfferListQueryDto,
} from "./dto.js"
import type { IOfferDocument } from "./model.js"

function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
}

export async function createOffer(
  dto: CreateOfferDto,
  userId: string,
): Promise<OfferResponseDto> {
  const baseSlug = generateSlug(dto.name)
  let slug = baseSlug
  let counter = 1

  while (await findOfferBySlug(slug)) {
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

  const payload: Partial<IOfferDocument> = {
    name: dto.name.trim(),
    slug,
    offerType: dto.offerType,
    discountConfig: {
      ...dto.discountConfig,
      freeProductId: freeProductObjectId as any,
    },
    applicability: {
      type: dto.applicability.type,
      categoryIds: categoryObjectIds as any,
      productIds: productObjectIds as any,
    },
    promoCode: dto.promoCode
      ? {
          code: dto.promoCode.code ? dto.promoCode.code.trim().toUpperCase() : undefined,
          usageLimitTotal: dto.promoCode.usageLimitTotal,
          usageLimitPerCustomer: dto.promoCode.usageLimitPerCustomer,
          couponRequired: dto.promoCode.couponRequired ?? false,
        }
      : undefined,
    priority: dto.priority ?? 0,
    allowStacking: dto.allowStacking ?? false,
    status: dto.status || CampaignStatus.DRAFT,
    startAt: dto.startAt ? new Date(dto.startAt) : undefined,
    endAt: dto.endAt ? new Date(dto.endAt) : undefined,
    createdBy: userId,
  }

  const created = await createOfferRecord(payload)
  return mapOfferDocumentToDto(created)
}

export async function getOfferById(id: string): Promise<OfferResponseDto> {
  const offer = await findOfferById(id)
  if (!offer) {
    throw new NotFoundError("Offer not found")
  }
  return mapOfferDocumentToDto(offer)
}

export async function getOffers(params: OfferListQueryDto) {
  const result = await findPaginatedOffers(params)
  return {
    offers: result.offers.map(mapOfferDocumentToDto),
    total: result.total,
    page: result.page,
    limit: result.limit,
    totalPages: result.totalPages,
  }
}

export async function updateOffer(
  id: string,
  dto: UpdateOfferDto,
  userId: string,
): Promise<OfferResponseDto> {
  const existing = await findOfferById(id)
  if (!existing) {
    throw new NotFoundError("Offer not found")
  }

  let slug = existing.slug
  if (dto.name && dto.name !== existing.name) {
    const baseSlug = generateSlug(dto.name)
    slug = baseSlug
    let counter = 1
    while (true) {
      const match = await findOfferBySlug(slug)
      if (!match || match._id.toString() === id) break
      slug = `${baseSlug}-${counter}`
      counter++
    }
  }

  const payload: Partial<IOfferDocument> = {
    ...(dto.name && { name: dto.name.trim(), slug }),
    ...(dto.offerType && { offerType: dto.offerType }),
    ...(dto.priority !== undefined && { priority: dto.priority }),
    ...(dto.allowStacking !== undefined && { allowStacking: dto.allowStacking }),
    ...(dto.status && { status: dto.status }),
    updatedBy: userId,
  }

  if (dto.startAt !== undefined) payload.startAt = dto.startAt ? new Date(dto.startAt) : undefined
  if (dto.endAt !== undefined) payload.endAt = dto.endAt ? new Date(dto.endAt) : undefined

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

  if (dto.promoCode !== undefined) {
    payload.promoCode = dto.promoCode
      ? {
          code: dto.promoCode.code ? dto.promoCode.code.trim().toUpperCase() : undefined,
          usageLimitTotal: dto.promoCode.usageLimitTotal,
          usageLimitPerCustomer: dto.promoCode.usageLimitPerCustomer,
          couponRequired: dto.promoCode.couponRequired ?? false,
        }
      : undefined
  }

  const updated = await updateOfferRecord(id, payload)
  if (!updated) {
    throw new NotFoundError("Offer update failed")
  }
  return mapOfferDocumentToDto(updated)
}

export async function setOfferStatus(
  id: string,
  status: CampaignStatus,
  userId: string,
): Promise<OfferResponseDto> {
  const updated = await updateOfferRecord(id, { status, updatedBy: userId })
  if (!updated) {
    throw new NotFoundError("Offer not found")
  }
  return mapOfferDocumentToDto(updated)
}

export async function deleteOffer(id: string): Promise<OfferResponseDto> {
  const deleted = await deleteOfferRecord(id)
  if (!deleted) {
    throw new NotFoundError("Offer not found")
  }
  return mapOfferDocumentToDto(deleted)
}

export async function restoreOffer(id: string): Promise<OfferResponseDto> {
  const restored = await restoreOfferRecord(id)
  if (!restored) {
    throw new NotFoundError("Offer not found")
  }
  return mapOfferDocumentToDto(restored)
}

export async function permanentlyDeleteOffer(id: string): Promise<boolean> {
  const deleted = await permanentlyDeleteOfferRecord(id)
  if (!deleted) {
    throw new NotFoundError("Offer not found")
  }
  return true
}
