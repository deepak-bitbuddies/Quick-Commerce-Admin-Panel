import {
  CampaignType,
  CampaignStatus,
  ApplicabilityType,
  DiscountType,
} from "../enums/campaign"

export const CAMPAIGN_TYPE_LABELS: Record<CampaignType, string> = {
  [CampaignType.FESTIVAL]: "Festival",
  [CampaignType.FLASH_SALE]: "Flash Sale",
  [CampaignType.WEEKEND_OFFER]: "Weekend Offer",
  [CampaignType.SEASONAL_SALE]: "Seasonal Sale",
  [CampaignType.CLEARANCE_SALE]: "Clearance Sale",
  [CampaignType.NEW_CUSTOMER_OFFER]: "New Customer Offer",
  [CampaignType.GENERAL_PROMOTION]: "General Promotion",
}

export const CAMPAIGN_STATUS_LABELS: Record<CampaignStatus, string> = {
  [CampaignStatus.DRAFT]: "Draft",
  [CampaignStatus.SCHEDULED]: "Scheduled",
  [CampaignStatus.ACTIVE]: "Active",
  [CampaignStatus.PAUSED]: "Paused",
  [CampaignStatus.EXPIRED]: "Expired",
  [CampaignStatus.ARCHIVED]: "Archived",
}

export const APPLICABILITY_TYPE_LABELS: Record<ApplicabilityType, string> = {
  [ApplicabilityType.ENTIRE_STORE]: "Entire Store",
  [ApplicabilityType.SELECTED_CATEGORIES]: "Selected Categories",
  [ApplicabilityType.SELECTED_PRODUCTS]: "Selected Products",
}

export const DISCOUNT_TYPE_LABELS: Record<DiscountType, string> = {
  [DiscountType.PERCENTAGE]: "Percentage Discount",
  [DiscountType.FLAT]: "Flat Discount",
  [DiscountType.BUY_X_GET_Y]: "Buy X Get Y",
  [DiscountType.BUY_X_GET_X]: "Buy X Get X",
  [DiscountType.FREE_PRODUCT]: "Free Product",
  [DiscountType.FREE_DELIVERY]: "Free Delivery",
  [DiscountType.MINIMUM_ORDER_DISCOUNT]: "Minimum Order Discount",
}

export const DEFAULT_CAMPAIGN_PAGE_SIZE = 10
