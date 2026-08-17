import type { ICampaignDocument } from "./model.js"
import type { CampaignResponseDto } from "./dto.ts"
import { CampaignStatus, RecurrenceType, ApplicabilityType, DiscountType } from "./enums.js"

export function resolveCampaignComputedStatus(doc: ICampaignDocument): CampaignStatus {
  if (doc.status === CampaignStatus.ARCHIVED) {
    return CampaignStatus.ARCHIVED
  }
  if (doc.status === CampaignStatus.PAUSED) {
    return CampaignStatus.PAUSED
  }
  if (doc.status === CampaignStatus.DRAFT) {
    return CampaignStatus.DRAFT
  }

  const now = new Date()
  const start = new Date(doc.startAt)
  const end = new Date(doc.endAt)

  if (now < start) {
    return CampaignStatus.SCHEDULED
  }
  if (now > end) {
    return CampaignStatus.EXPIRED
  }
  return CampaignStatus.ACTIVE
}

export function toCampaignResponseDto(doc: ICampaignDocument): CampaignResponseDto {
  const computedStatus = resolveCampaignComputedStatus(doc)

  return {
    id: doc._id.toString(),
    name: doc.name,
    slug: doc.slug,
    type: doc.type,
    shortDescription: doc.shortDescription || undefined,
    fullDescription: doc.fullDescription || undefined,
    adminNotes: doc.adminNotes || undefined,
    status: doc.status,
    computedStatus,
    startAt: doc.startAt ? doc.startAt.toISOString() : "",
    endAt: doc.endAt ? doc.endAt.toISOString() : "",
    timezone: doc.timezone || "Asia/Kolkata",
    recurrence: {
      type: doc.recurrence?.type || RecurrenceType.NONE,
      daysOfWeek: doc.recurrence?.daysOfWeek || [],
    },
    priority: doc.priority ?? 0,
    allowStacking: Boolean(doc.allowStacking),
    applicability: {
      type: doc.applicability?.type || ApplicabilityType.ENTIRE_STORE,
      categoryIds: doc.applicability?.categoryIds ? doc.applicability.categoryIds.filter(Boolean).map((id: any) => id.toString()) : [],
      productIds: doc.applicability?.productIds ? doc.applicability.productIds.filter(Boolean).map((id: any) => id.toString()) : [],
    },
    discountConfig: {
      discountType: doc.discountConfig?.discountType || DiscountType.PERCENTAGE,
      discountPercentage: doc.discountConfig?.discountPercentage ?? undefined,
      flatDiscountAmount: doc.discountConfig?.flatDiscountAmount ?? undefined,
      minOrderAmount: doc.discountConfig?.minOrderAmount ?? undefined,
      maxDiscountAmount: doc.discountConfig?.maxDiscountAmount ?? undefined,
      minQuantity: doc.discountConfig?.minQuantity ?? undefined,
      maxQuantity: doc.discountConfig?.maxQuantity ?? undefined,
      buyQuantity: doc.discountConfig?.buyQuantity ?? undefined,
      getQuantity: doc.discountConfig?.getQuantity ?? undefined,
      freeProductId: doc.discountConfig?.freeProductId ? doc.discountConfig.freeProductId.toString() : undefined,
      usageLimitTotal: doc.discountConfig?.usageLimitTotal ?? undefined,
      usageLimitPerCustomer: doc.discountConfig?.usageLimitPerCustomer ?? undefined,
      couponCode: doc.discountConfig?.couponCode || undefined,
      couponRequired: doc.discountConfig?.couponRequired ?? false,
    },
    content: {
      headline: doc.content?.headline || doc.name,
      subtitle: doc.content?.subtitle || undefined,
      description: doc.content?.description || undefined,
      ctaText: doc.content?.ctaText || "Shop Now",
      ctaUrl: doc.content?.ctaUrl || "/products",
      promoBadge: doc.content?.promoBadge || undefined,
      promoLabel: doc.content?.promoLabel || undefined,
      desktopBanner: doc.content?.desktopBanner || undefined,
      mobileBanner: doc.content?.mobileBanner || undefined,
      backgroundImage: doc.content?.backgroundImage || undefined,
      campaignIcon: doc.content?.campaignIcon || undefined,
    },
    theme: {
      primaryColor: doc.theme?.primaryColor || "#F59E0B",
      secondaryColor: doc.theme?.secondaryColor || "#D97706",
      backgroundColor: doc.theme?.backgroundColor || "#FFFBEB",
      textColor: doc.theme?.textColor || "#1F2937",
      buttonColor: doc.theme?.buttonColor || "#F59E0B",
      buttonTextColor: doc.theme?.buttonTextColor || "#FFFFFF",
      gradient: doc.theme?.gradient || undefined,
      borderRadius: doc.theme?.borderRadius || "0.5rem",
      animationsEnabled: doc.theme?.animationsEnabled ?? true,
    },
    offerIds: (doc.offerIds || [])
      .filter(Boolean)
      .map((id: any) => (id._id ? id._id.toString() : id?.toString?.() || String(id))),
    linkedOffers: (doc.offerIds || [])
      .filter((item: any) => Boolean(item && item._id && item.name))
      .map((item: any) => ({
        id: item._id.toString(),
        name: item.name,
        slug: item.slug,
        offerType: item.offerType,
        discountConfig: item.discountConfig,
        applicability: item.applicability,
        promoCode: item.promoCode,
        priority: item.priority,
        status: item.status,
        startAt: item.startAt ? item.startAt.toISOString() : undefined,
        endAt: item.endAt ? item.endAt.toISOString() : undefined,
      })),
    createdBy: doc.createdBy,
    updatedBy: doc.updatedBy || undefined,
    createdAt: doc.createdAt ? doc.createdAt.toISOString() : "",
    updatedAt: doc.updatedAt ? doc.updatedAt.toISOString() : "",
  }
}
