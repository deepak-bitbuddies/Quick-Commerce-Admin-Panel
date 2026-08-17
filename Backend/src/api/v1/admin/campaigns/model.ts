import { Schema, model, type Document, type Types } from "mongoose"
import {
  CampaignStatus,
  CampaignType,
  ApplicabilityType,
  DiscountType,
  RecurrenceType,
} from "./enums.js"

export interface ICampaignDocument extends Document {
  name: string
  slug: string
  type: CampaignType | string
  shortDescription?: string
  fullDescription?: string
  adminNotes?: string
  status: CampaignStatus
  startAt: Date
  endAt: Date
  timezone: string
  recurrence: {
    type: RecurrenceType
    daysOfWeek?: number[]
  }
  priority: number
  allowStacking: boolean
  applicability: {
    type: ApplicabilityType
    categoryIds: Types.ObjectId[]
    productIds: Types.ObjectId[]
  }
  discountConfig: {
    discountType: DiscountType
    discountPercentage?: number
    flatDiscountAmount?: number
    minOrderAmount?: number
    maxDiscountAmount?: number
    minQuantity?: number
    maxQuantity?: number
    buyQuantity?: number
    getQuantity?: number
    freeProductId?: Types.ObjectId
    usageLimitTotal?: number
    usageLimitPerCustomer?: number
    couponCode?: string
    couponRequired?: boolean
  }
  content: {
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
  theme: {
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
  offerIds: Types.ObjectId[]
  createdBy: string
  updatedBy?: string
  deletedAt?: Date | null
  createdAt: Date
  updatedAt: Date
}

const CampaignSchema = new Schema<ICampaignDocument>(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    type: {
      type: String,
      required: true,
      trim: true,
      default: CampaignType.GENERAL_PROMOTION,
    },
    shortDescription: { type: String, trim: true },
    fullDescription: { type: String, trim: true },
    adminNotes: { type: String, trim: true },
    status: {
      type: String,
      enum: Object.values(CampaignStatus),
      required: true,
      default: CampaignStatus.DRAFT,
      index: true,
    },
    startAt: { type: Date, required: true, index: true },
    endAt: { type: Date, required: true, index: true },
    timezone: { type: String, default: "Asia/Kolkata" },
    recurrence: {
      type: {
        type: String,
        enum: Object.values(RecurrenceType),
        default: RecurrenceType.NONE,
      },
      daysOfWeek: [{ type: Number }],
    },
    priority: { type: Number, default: 0, index: true },
    allowStacking: { type: Boolean, default: false },
    applicability: {
      type: {
        type: String,
        enum: Object.values(ApplicabilityType),
        required: true,
        default: ApplicabilityType.ENTIRE_STORE,
      },
      categoryIds: [{ type: Schema.Types.ObjectId, ref: "Category" }],
      productIds: [{ type: Schema.Types.ObjectId, ref: "Product" }],
    },
    discountConfig: {
      discountType: {
        type: String,
        enum: Object.values(DiscountType),
        required: true,
        default: DiscountType.PERCENTAGE,
      },
      discountPercentage: { type: Number, min: 0, max: 100 },
      flatDiscountAmount: { type: Number, min: 0 },
      minOrderAmount: { type: Number, min: 0, default: 0 },
      maxDiscountAmount: { type: Number, min: 0 },
      minQuantity: { type: Number, min: 1, default: 1 },
      maxQuantity: { type: Number },
      buyQuantity: { type: Number, min: 1 },
      getQuantity: { type: Number, min: 1 },
      freeProductId: { type: Schema.Types.ObjectId, ref: "Product" },
      usageLimitTotal: { type: Number },
      usageLimitPerCustomer: { type: Number },
      couponCode: { type: String, trim: true, uppercase: true },
      couponRequired: { type: Boolean, default: false },
    },
    content: {
      headline: { type: String, required: true, trim: true },
      subtitle: { type: String, trim: true },
      description: { type: String, trim: true },
      ctaText: { type: String, default: "Shop Now", trim: true },
      ctaUrl: { type: String, default: "/products", trim: true },
      promoBadge: { type: String, trim: true },
      promoLabel: { type: String, trim: true },
      desktopBanner: { type: String },
      mobileBanner: { type: String },
      backgroundImage: { type: String },
      campaignIcon: { type: String },
    },
    theme: {
      primaryColor: { type: String, default: "#F59E0B" },
      secondaryColor: { type: String, default: "#D97706" },
      backgroundColor: { type: String, default: "#FFFBEB" },
      textColor: { type: String, default: "#1F2937" },
      buttonColor: { type: String, default: "#F59E0B" },
      buttonTextColor: { type: String, default: "#FFFFFF" },
      gradient: { type: String },
      borderRadius: { type: String, default: "0.5rem" },
      animationsEnabled: { type: Boolean, default: true },
    },
    offerIds: [{ type: Schema.Types.ObjectId, ref: "Offer" }],
    createdBy: { type: String, required: true },
    updatedBy: { type: String },
    deletedAt: { type: Date, default: null, index: true },
  },
  {
    timestamps: true,
  },
)

CampaignSchema.index({ status: 1, startAt: 1, endAt: 1, priority: -1 })
CampaignSchema.index({ "applicability.type": 1, "applicability.categoryIds": 1 })
CampaignSchema.index({ "applicability.type": 1, "applicability.productIds": 1 })

export const CampaignModel = model<ICampaignDocument>("Campaign", CampaignSchema)
