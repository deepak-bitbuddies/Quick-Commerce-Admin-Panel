import {
  CampaignStatus,
  CampaignType,
  ApplicabilityType,
  DiscountType,
  RecurrenceType,
} from "../enums/campaign"

export interface Recurrence {
  type: RecurrenceType
  daysOfWeek?: number[]
}

export interface Applicability {
  type: ApplicabilityType
  categoryIds: string[]
  productIds: string[]
}

export interface DiscountConfig {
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

export interface CampaignContent {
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

export interface CampaignTheme {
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

export interface Campaign {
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
  recurrence: Recurrence
  priority: number
  allowStacking: boolean
  applicability: Applicability
  discountConfig: DiscountConfig
  content: CampaignContent
  theme: CampaignTheme
  offerIds?: string[]
  linkedOffers?: any[]
  isDeleted?: boolean
  createdBy: string
  updatedBy?: string
  createdAt: string
  updatedAt: string
}

export interface CampaignListParams {
  page?: number
  limit?: number
  search?: string
  status?: CampaignStatus
  type?: CampaignType | string
  deleted?: boolean
  sortBy?: string
  sortOrder?: "asc" | "desc"
}

export interface CampaignListResult {
  campaigns: Campaign[]
  total: number
  page: number
  pageSize: number
}
