import { z } from "zod"
import {
  CampaignStatus,
  CampaignType,
  ApplicabilityType,
  DiscountType,
  RecurrenceType,
} from "./enums.js"

export const recurrenceSchema = z.object({
  type: z.nativeEnum(RecurrenceType).default(RecurrenceType.NONE),
  daysOfWeek: z.array(z.number().min(0).max(6)).optional(),
})

export const applicabilitySchema = z.object({
  type: z.nativeEnum(ApplicabilityType).default(ApplicabilityType.ENTIRE_STORE),
  categoryIds: z.array(z.string()).default([]),
  productIds: z.array(z.string()).default([]),
})

export const discountConfigSchema = z.object({
  discountType: z.nativeEnum(DiscountType).default(DiscountType.PERCENTAGE),
  discountPercentage: z.number().min(0).max(100).optional(),
  flatDiscountAmount: z.number().min(0).optional(),
  minOrderAmount: z.number().min(0).optional(),
  maxDiscountAmount: z.number().min(0).optional(),
  minQuantity: z.number().min(1).optional(),
  maxQuantity: z.number().min(1).optional(),
  buyQuantity: z.number().min(1).optional(),
  getQuantity: z.number().min(1).optional(),
  freeProductId: z.string().optional(),
  usageLimitTotal: z.number().min(1).optional(),
  usageLimitPerCustomer: z.number().min(1).optional(),
  couponCode: z.string().optional(),
  couponRequired: z.boolean().default(false),
})

export const contentSchema = z.object({
  headline: z.string().min(1, "Headline is required"),
  subtitle: z.string().optional(),
  description: z.string().optional(),
  ctaText: z.string().default("Shop Now"),
  ctaUrl: z.string().default("/products"),
  promoBadge: z.string().optional(),
  promoLabel: z.string().optional(),
  desktopBanner: z.string().optional(),
  mobileBanner: z.string().optional(),
  backgroundImage: z.string().optional(),
  campaignIcon: z.string().optional(),
})

export const themeSchema = z.object({
  primaryColor: z.string().default("#F59E0B"),
  secondaryColor: z.string().default("#D97706"),
  backgroundColor: z.string().default("#FFFBEB"),
  textColor: z.string().default("#1F2937"),
  buttonColor: z.string().default("#F59E0B"),
  buttonTextColor: z.string().default("#FFFFFF"),
  gradient: z.string().optional(),
  borderRadius: z.string().default("0.5rem"),
  animationsEnabled: z.boolean().default(true),
})

export const createCampaignSchema = z.object({
  name: z.string().min(2, "Campaign name must be at least 2 characters"),
  type: z.string().min(1, "Campaign type is required").default(CampaignType.GENERAL_PROMOTION),
  shortDescription: z.string().optional(),
  fullDescription: z.string().optional(),
  adminNotes: z.string().optional(),
  status: z.nativeEnum(CampaignStatus).default(CampaignStatus.DRAFT),
  startAt: z.string().min(1, "Start date is required"),
  endAt: z.string().min(1, "End date is required"),
  timezone: z.string().default("Asia/Kolkata"),
  recurrence: recurrenceSchema.optional(),
  priority: z.number().default(0),
  allowStacking: z.boolean().default(false),
  offerIds: z.array(z.string()).optional().default([]),
  applicability: applicabilitySchema,
  discountConfig: discountConfigSchema,
  content: contentSchema,
  theme: themeSchema.optional(),
})

export const updateCampaignSchema = createCampaignSchema.partial()

export const patchStatusSchema = z.object({
  status: z.nativeEnum(CampaignStatus),
})

export const campaignIdParamsSchema = z.object({
  id: z.string().min(1, "Campaign ID is required"),
})

export const listCampaignsQuerySchema = z.object({
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(10),
  search: z.string().optional(),
  status: z.nativeEnum(CampaignStatus).optional(),
  type: z.string().optional(),
  deleted: z.preprocess((val) => (val === "true" ? true : val === "false" ? false : undefined), z.boolean().optional()),
  sortBy: z.string().default("createdAt"),
  sortOrder: z.enum(["asc", "desc"]).default("desc"),
})
