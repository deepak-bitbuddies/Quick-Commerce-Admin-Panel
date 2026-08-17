import { Schema, model, type Document, type Types } from "mongoose"
import {
  CampaignStatus,
  ApplicabilityType,
  DiscountType,
} from "../campaigns/enums.js"

export interface IOfferDocument extends Document {
  name: string
  slug: string
  offerType: DiscountType
  discountConfig: {
    discountType: DiscountType
    discountPercentage?: number
    flatDiscountAmount?: number
    buyQuantity?: number
    getQuantity?: number
    freeProductId?: Types.ObjectId
    minOrderAmount?: number
    maxDiscountAmount?: number
    minQuantity?: number
    maxQuantity?: number
  }
  applicability: {
    type: ApplicabilityType
    categoryIds: Types.ObjectId[]
    productIds: Types.ObjectId[]
  }
  promoCode?: {
    code?: string
    usageLimitTotal?: number
    usageLimitPerCustomer?: number
    couponRequired: boolean
  }
  priority: number
  allowStacking: boolean
  status: CampaignStatus
  startAt?: Date
  endAt?: Date
  deletedAt?: Date | null
  createdBy: string
  updatedBy?: string
  createdAt: Date
  updatedAt: Date
}

const OfferSchema = new Schema<IOfferDocument>(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    offerType: {
      type: String,
      enum: Object.values(DiscountType),
      required: true,
      default: DiscountType.PERCENTAGE,
    },
    discountConfig: {
      discountType: { type: String, enum: Object.values(DiscountType), required: true },
      discountPercentage: { type: Number, min: 0, max: 100 },
      flatDiscountAmount: { type: Number, min: 0 },
      buyQuantity: { type: Number, min: 1 },
      getQuantity: { type: Number, min: 1 },
      freeProductId: { type: Schema.Types.ObjectId, ref: "Product" },
      minOrderAmount: { type: Number, min: 0, default: 0 },
      maxDiscountAmount: { type: Number, min: 0 },
      minQuantity: { type: Number, min: 1 },
      maxQuantity: { type: Number, min: 1 },
    },
    applicability: {
      type: {
        type: String,
        enum: Object.values(ApplicabilityType),
        default: ApplicabilityType.ENTIRE_STORE,
      },
      categoryIds: [{ type: Schema.Types.ObjectId, ref: "Category" }],
      productIds: [{ type: Schema.Types.ObjectId, ref: "Product" }],
    },
    promoCode: {
      code: { type: String, uppercase: true, trim: true },
      usageLimitTotal: { type: Number, min: 1 },
      usageLimitPerCustomer: { type: Number, min: 1 },
      couponRequired: { type: Boolean, default: false },
    },
    priority: { type: Number, default: 0, index: true },
    allowStacking: { type: Boolean, default: false },
    status: {
      type: String,
      enum: Object.values(CampaignStatus),
      required: true,
      default: CampaignStatus.DRAFT,
      index: true,
    },
    startAt: { type: Date, index: true },
    endAt: { type: Date, index: true },
    deletedAt: { type: Date, default: null, index: true },
    createdBy: { type: String, required: true },
    updatedBy: { type: String },
  },
  {
    timestamps: true,
  },
)

OfferSchema.index({ status: 1, startAt: 1, endAt: 1, priority: -1 })
OfferSchema.index({ "promoCode.code": 1 })

export const OfferModel = model<IOfferDocument>("Offer", OfferSchema)
