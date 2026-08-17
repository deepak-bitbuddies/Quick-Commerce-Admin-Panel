import {
  CampaignStatus,
  CampaignType,
  ApplicabilityType,
  DiscountType,
  RecurrenceType,
} from "./enums.js"

export interface RecurrenceDto {
  type: RecurrenceType
  daysOfWeek?: number[]
}

export interface ApplicabilityDto {
  type: ApplicabilityType
  categoryIds: string[]
  productIds: string[]
}

export interface DiscountConfigDto {
  discountType: DiscountType
  discountPercentage?: number
  flatDiscountAmount?: number
  minOrderAmount?: number
  maxDiscountAmount?: number
  minQuantity?: number
  maxQuantity?: number
  buyQuantity?: number
  getQuantity?: number
  freeProductId?: string
  usageLimitTotal?: number
  usageLimitPerCustomer?: number
  couponCode?: string
  couponRequired?: boolean
}

export interface CampaignContentDto {
  headline: string
  subtitle?: string
  description?: string
  ctaText?: string
  ctaUrl?: string
  promoBadge?: string
  promoLabel?: string
  desktopBanner?: string
  mobileBanner?: string
  backgroundImage?: string
  campaignIcon?: string
}

export interface CampaignThemeDto {
  primaryColor: string
  secondaryColor: string
  backgroundColor: string
  textColor: string
  buttonColor: string
  buttonTextColor: string
  gradient?: string
  borderRadius?: string
  animationsEnabled: boolean
}

export interface CreateCampaignDto {
  name: string
  type: CampaignType | string
  shortDescription?: string
  fullDescription?: string
  adminNotes?: string
  status?: CampaignStatus
  startAt: string
  endAt: string
  timezone?: string
  recurrence?: RecurrenceDto
  priority?: number
  allowStacking?: boolean
  applicability: ApplicabilityDto
  discountConfig: DiscountConfigDto
  content: CampaignContentDto
  theme?: CampaignThemeDto
  offerIds?: string[]
}

export interface UpdateCampaignDto {
  name?: string
  type?: CampaignType | string
  shortDescription?: string
  fullDescription?: string
  adminNotes?: string
  status?: CampaignStatus
  startAt?: string
  endAt?: string
  timezone?: string
  recurrence?: RecurrenceDto
  priority?: number
  allowStacking?: boolean
  applicability?: ApplicabilityDto
  discountConfig?: DiscountConfigDto
  content?: CampaignContentDto
  theme?: CampaignThemeDto
  offerIds?: string[]
}

export interface CampaignResponseDto {
  id: string
  name: string
  slug: string
  type: CampaignType | string
  shortDescription?: string
  fullDescription?: string
  adminNotes?: string
  status: CampaignStatus
  computedStatus: CampaignStatus
  startAt: string
  endAt: string
  timezone: string
  recurrence: RecurrenceDto
  priority: number
  allowStacking: boolean
  applicability: ApplicabilityDto
  discountConfig: DiscountConfigDto
  content: CampaignContentDto
  theme: CampaignThemeDto
  offerIds: string[]
  linkedOffers?: any[]
  isDeleted?: boolean
  createdBy: string
  updatedBy?: string
  createdAt: string
  updatedAt: string
}

export interface CampaignListQueryDto {
  page?: number
  limit?: number
  search?: string
  status?: CampaignStatus
  type?: CampaignType | string
  deleted?: boolean
  sortBy?: string
  sortOrder?: "asc" | "desc"
}

export interface ProductDiscountEvaluationDto {
  productId: string
  originalPrice: number
  quantity?: number
}

export interface CartDiscountEvaluationDto {
  cartItems: {
    productId: string
    categoryId?: string
    price: number
    quantity: number
  }[]
  cartTotal: number
  couponCode?: string
}
