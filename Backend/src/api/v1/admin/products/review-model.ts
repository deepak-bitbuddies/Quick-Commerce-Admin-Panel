import { Schema, model, type Types } from "mongoose"

import { ProductReviewStatus } from "./enums.js"

export interface ProductReviewDocument {
  _id: Types.ObjectId
  productId: Types.ObjectId
  customerName: string
  rating: number
  reviewText: string
  reviewImages: string[]
  adminReply: string
  isVerifiedPurchase: boolean
  status: ProductReviewStatus
  createdBy: string
  updatedBy: string
  createdAt: Date
  updatedAt: Date
}

const productReviewSchema = new Schema<ProductReviewDocument>(
  {
    productId: {
      type: Schema.Types.ObjectId,
      ref: "Product",
      required: true,
      index: true,
    },
    customerName: {
      type: String,
      required: true,
      trim: true,
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
      index: true,
    },
    reviewText: {
      type: String,
      trim: true,
      default: "",
    },
    reviewImages: {
      type: [String],
      default: [],
    },
    adminReply: {
      type: String,
      trim: true,
      default: "",
    },
    isVerifiedPurchase: {
      type: Boolean,
      default: false,
      index: true,
    },
    status: {
      type: String,
      enum: Object.values(ProductReviewStatus),
      default: ProductReviewStatus.APPROVED,
      index: true,
    },
    createdBy: {
      type: String,
      required: true,
    },
    updatedBy: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
    collection: "product_reviews",
  },
)

export const ProductReviewModel = model<ProductReviewDocument>("ProductReview", productReviewSchema)
