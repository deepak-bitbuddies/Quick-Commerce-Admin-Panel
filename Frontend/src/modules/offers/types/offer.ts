import {
  CampaignStatus,
  ApplicabilityType,
  DiscountType,
} from "../../campaigns/enums/campaign"

export interface OfferDiscountConfig {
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

export interface OfferApplicability {
  type: ApplicabilityType
  categoryIds: string[]
  productIds: string[]
}

export interface OfferPromoCode {
  code?: string
  usageLimitTotal?: number
  usageLimitPerCustomer?: number
  couponRequired?: boolean
}

export interface Offer {
  id: string
  name: string
  slug: string
  offerType: DiscountType
  discountConfig: OfferDiscountConfig
  applicability: OfferApplicability
  promoCode?: OfferPromoCode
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

export interface OfferListParams {
  page?: number
  limit?: number
  search?: string
  status?: CampaignStatus
  offerType?: DiscountType
  deleted?: boolean
  sortBy?: string
  sortOrder?: "asc" | "desc"
}

export interface OfferListResult {
  offers: Offer[]
  total: number
  page: number
  limit: number
  totalPages: number
}
