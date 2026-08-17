import { CampaignStatus } from "../campaigns/enums.js"
import type { IOfferDocument } from "./model.js"
import type { OfferResponseDto } from "./dto.js"

export function resolveOfferComputedStatus(doc: IOfferDocument): CampaignStatus {
  if (doc.status === CampaignStatus.PAUSED) {
    return CampaignStatus.PAUSED
  }
  if (doc.status === CampaignStatus.DRAFT) {
    return CampaignStatus.DRAFT
  }

  const now = new Date()
  if (doc.startAt && now < doc.startAt) {
    return CampaignStatus.SCHEDULED
  }
  if (doc.endAt && now > doc.endAt) {
    return CampaignStatus.EXPIRED
  }

  return CampaignStatus.ACTIVE
}

export function mapOfferDocumentToDto(doc: IOfferDocument): OfferResponseDto {
  const computedStatus = resolveOfferComputedStatus(doc)

  return {
    id: doc._id.toString(),
    name: doc.name,
    slug: doc.slug,
    offerType: doc.offerType,
    discountConfig: {
      discountType: doc.discountConfig.discountType,
      discountPercentage: doc.discountConfig.discountPercentage,
      flatDiscountAmount: doc.discountConfig.flatDiscountAmount,
      buyQuantity: doc.discountConfig.buyQuantity,
      getQuantity: doc.discountConfig.getQuantity,
      freeProductId: doc.discountConfig.freeProductId?.toString(),
      minOrderAmount: doc.discountConfig.minOrderAmount,
      maxDiscountAmount: doc.discountConfig.maxDiscountAmount,
      minQuantity: doc.discountConfig.minQuantity,
      maxQuantity: doc.discountConfig.maxQuantity,
    },
    applicability: {
      type: doc.applicability.type,
      categoryIds: (doc.applicability.categoryIds || []).map((id) => id.toString()),
      productIds: (doc.applicability.productIds || []).map((id) => id.toString()),
    },
    promoCode: doc.promoCode
      ? {
          code: doc.promoCode.code,
          usageLimitTotal: doc.promoCode.usageLimitTotal,
          usageLimitPerCustomer: doc.promoCode.usageLimitPerCustomer,
          couponRequired: doc.promoCode.couponRequired,
        }
      : undefined,
    priority: doc.priority,
    allowStacking: Boolean(doc.allowStacking),
    status: doc.status,
    computedStatus,
    startAt: doc.startAt ? doc.startAt.toISOString() : undefined,
    endAt: doc.endAt ? doc.endAt.toISOString() : undefined,
    createdBy: doc.createdBy,
    updatedBy: doc.updatedBy,
    createdAt: doc.createdAt.toISOString(),
    updatedAt: doc.updatedAt.toISOString(),
  }
}
