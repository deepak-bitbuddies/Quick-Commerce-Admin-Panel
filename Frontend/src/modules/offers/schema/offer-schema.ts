import { z } from "zod"
import {
  CampaignStatus,
  ApplicabilityType,
  DiscountType,
} from "../../campaigns/enums/campaign"

export const offerFormSchema = z.object({
  name: z.string().min(2, "Offer name must be at least 2 characters"),
  offerType: z.nativeEnum(DiscountType),
  priority: z.number().default(0),
  allowStacking: z.boolean().default(false),
  status: z.nativeEnum(CampaignStatus).default(CampaignStatus.DRAFT),
  startAt: z.string().optional(),
  endAt: z.string().optional(),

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

  promoCode: z.object({
    code: z.string().optional(),
    usageLimitTotal: z.number().min(1).optional(),
    usageLimitPerCustomer: z.number().min(1).optional(),
    couponRequired: z.boolean().default(false),
  }).optional(),
})

export type OfferFormValues = z.infer<typeof offerFormSchema>
