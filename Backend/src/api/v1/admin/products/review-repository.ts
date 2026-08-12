import { Types } from "mongoose"

import { ProductReviewModel, type ProductReviewDocument } from "./review-model.js"

export interface CreateReviewInput {
  productId: Types.ObjectId
  customerName: string
  rating: number
  reviewText?: string
  reviewImages?: string[]
  adminReply?: string
  isVerifiedPurchase?: boolean
  status?: string
  createdBy: string
  updatedBy: string
}

/** A review row joined with its parent product's name — used for the
 * cross-product admin listing where the product context isn't implied. */
export interface ReviewWithProductName extends ProductReviewDocument {
  productName?: string
}

/**
 * Creates a Product Review.
 */
export async function createReview(data: CreateReviewInput): Promise<ProductReviewDocument> {
  const review = new ProductReviewModel(data)
  await review.save()
  return review.toObject() as ProductReviewDocument
}

/**
 * Finds a Review by ID.
 */
export async function findReviewById(id: string | Types.ObjectId): Promise<ProductReviewDocument | null> {
  const doc = await ProductReviewModel.findById(id)
  return doc ? (doc.toObject() as ProductReviewDocument) : null
}

/**
 * Lists all Reviews belonging to a single Product.
 */
export async function findReviewsByProductId(productId: string | Types.ObjectId): Promise<ProductReviewDocument[]> {
  const docs = await ProductReviewModel.find({ productId: new Types.ObjectId(productId) })
    .sort({ createdAt: -1 })
    .lean()
    .exec()
  return docs as ProductReviewDocument[]
}

/**
 * Lists every Review across all products, joined with the owning product's
 * name for display context (admin-wide review management view).
 */
export async function listAllReviews(): Promise<ReviewWithProductName[]> {
  const docs = await ProductReviewModel.aggregate([
    { $sort: { createdAt: -1 } },
    {
      $lookup: {
        from: "products",
        localField: "productId",
        foreignField: "_id",
        as: "product",
      },
    },
    { $addFields: { productName: { $arrayElemAt: ["$product.name", 0] } } },
    { $project: { product: 0 } },
  ])
  return docs as ReviewWithProductName[]
}

/**
 * Updates a Review by ID.
 */
export async function updateReview(
  id: string | Types.ObjectId,
  data: Partial<ProductReviewDocument>,
): Promise<ProductReviewDocument | null> {
  const doc = await ProductReviewModel.findByIdAndUpdate(id, { $set: data }, { new: true })
  return doc ? (doc.toObject() as ProductReviewDocument) : null
}

/**
 * Deletes a Review by ID.
 */
export async function deleteReview(id: string | Types.ObjectId): Promise<ProductReviewDocument | null> {
  const doc = await ProductReviewModel.findByIdAndDelete(id)
  return doc ? (doc.toObject() as ProductReviewDocument) : null
}
