import { Schema, model, type Types } from "mongoose"

import { ProductFaqStatus } from "./enums.js"

export interface ProductFaqDocument {
  _id: Types.ObjectId
  productId: Types.ObjectId
  question: string
  answer: string
  sortOrder: number
  status: ProductFaqStatus
  createdBy: string
  updatedBy: string
  createdAt: Date
  updatedAt: Date
}

const productFaqSchema = new Schema<ProductFaqDocument>(
  {
    productId: {
      type: Schema.Types.ObjectId,
      ref: "Product",
      required: true,
      index: true,
    },
    question: {
      type: String,
      required: true,
      trim: true,
    },
    answer: {
      type: String,
      required: true,
      trim: true,
    },
    sortOrder: {
      type: Number,
      default: 0,
      index: true,
    },
    status: {
      type: String,
      enum: Object.values(ProductFaqStatus),
      default: ProductFaqStatus.ACTIVE,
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
    collection: "product_faqs",
  },
)

export const ProductFaqModel = model<ProductFaqDocument>("ProductFaq", productFaqSchema)
