import { z } from "zod"
import {
  CampaignStatus,
  ApplicabilityType,
  DiscountType,
} from "../campaigns/enums.js"

export interface OfferDiscountConfigDto {
  discountType: DiscountType
  discountPercentage?: number
  flatDiscountAmount?: number
  buyQuantity?: number
  getQuantity?: number
  freeProductId?: string
  minOrderAmount?: number
  maxDiscountAmount?: number
  minQuantity?: number
  maxQuantity?: number
}

export interface OfferApplicabilityDto {
  type: ApplicabilityType
  categoryIds: string[]
  productIds: string[]
}

export interface OfferPromoCodeDto {
  code?: string
  usageLimitTotal?: number
  usageLimitPerCustomer?: number
  couponRequired?: boolean
}

export interface CreateOfferDto {
  name: string
  offerType: DiscountType
  discountConfig: OfferDiscountConfigDto
  applicability: OfferApplicabilityDto
  promoCode?: OfferPromoCodeDto
  priority?: number
  allowStacking?: boolean
  status?: CampaignStatus
  startAt?: string
  endAt?: string
}

export interface UpdateOfferDto {
  name?: string
  offerType?: DiscountType
  discountConfig?: OfferDiscountConfigDto
  applicability?: OfferApplicabilityDto
  promoCode?: OfferPromoCodeDto
  priority?: number
  allowStacking?: boolean
  status?: CampaignStatus
  startAt?: string
  endAt?: string
}

export interface OfferResponseDto {
  id: string
  name: string
  slug: string
  offerType: DiscountType
  discountConfig: OfferDiscountConfigDto
  applicability: OfferApplicabilityDto
  promoCode?: OfferPromoCodeDto
  priority: number
  allowStacking: boolean
  status: CampaignStatus
  computedStatus: CampaignStatus
  startAt?: string
  endAt?: string
  isDeleted?: boolean
  createdBy: string
  updatedBy?: string
  createdAt: string
  updatedAt: string
}

export interface OfferListQueryDto {
  page?: number
  limit?: number
  search?: string
  status?: CampaignStatus
  offerType?: DiscountType
  deleted?: boolean
  sortBy?: string
  sortOrder?: "asc" | "desc"
}

export const createOfferSchema = z.object({
  name: z.string().min(2, "Offer name must be at least 2 characters"),
  offerType: z.nativeEnum(DiscountType),
  discountConfig: z.object({
    discountType: z.nativeEnum(DiscountType),
    discountPercentage: z.number().min(0).max(100).optional(),
    flatDiscountAmount: z.number().min(0).optional(),
    buyQuantity: z.number().min(1).optional(),
    getQuantity: z.number().min(1).optional(),
    freeProductId: z.string().optional(),
    minOrderAmount: z.number().min(0).optional(),
    maxDiscountAmount: z.number().min(0).optional(),
    minQuantity: z.number().min(1).optional(),
    maxQuantity: z.number().min(1).optional(),
  }),
  applicability: z.object({
    type: z.nativeEnum(ApplicabilityType),
    categoryIds: z.array(z.string()).default([]),
    productIds: z.array(z.string()).default([]),
  }),
  promoCode: z
    .object({
      code: z.string().optional(),
      usageLimitTotal: z.number().min(1).optional(),
      usageLimitPerCustomer: z.number().min(1).optional(),
      couponRequired: z.boolean().default(false),
    })
    .optional(),
  priority: z.number().default(0),
  allowStacking: z.boolean().default(false),
  status: z.nativeEnum(CampaignStatus).default(CampaignStatus.DRAFT),
  startAt: z.string().optional(),
  endAt: z.string().optional(),
})

export const updateOfferSchema = createOfferSchema.partial()

export const patchOfferStatusSchema = z.object({
  status: z.nativeEnum(CampaignStatus),
})

export const offerIdParamsSchema = z.object({
  id: z.string().min(1, "Offer ID is required"),
})

export const listOffersQuerySchema = z.object({
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(10),
  search: z.string().optional(),
  status: z.nativeEnum(CampaignStatus).optional(),
  offerType: z.nativeEnum(DiscountType).optional(),
  deleted: z.preprocess((val) => (val === "true" ? true : val === "false" ? false : undefined), z.boolean().optional()),
  sortBy: z.string().default("createdAt"),
  sortOrder: z.enum(["asc", "desc"]).default("desc"),
})
