import { Types } from "mongoose"

import {
  createReview,
  findReviewsByProductId,
  listAllReviews as dbListAllReviews,
  updateReview,
  deleteReview,
  type ReviewWithProductName,
} from "./review-repository.js"
import type { ProductReviewDocument } from "./review-model.js"
import type { CreateReviewDto, UpdateReviewDto } from "./dto.js"
import { NotFoundError, ValidationError } from "../../../../shared/errors/index.js"

/**
 * Lists every review across all products (admin-wide view).
 */
export async function getAllReviews(): Promise<ReviewWithProductName[]> {
  return dbListAllReviews()
}

/**
 * Lists reviews belonging to a single Product.
 */
export async function getProductReviews(productId: string): Promise<ProductReviewDocument[]> {
  if (!Types.ObjectId.isValid(productId)) {
    throw new ValidationError("Invalid product ID format")
  }
  return findReviewsByProductId(productId)
}

/**
 * Creates a review for a Product.
 */
export async function createProductReview(
  productId: string,
  dto: CreateReviewDto,
  createdBy: string,
): Promise<ProductReviewDocument> {
  if (!Types.ObjectId.isValid(productId)) {
    throw new ValidationError("Invalid product ID format")
  }

  return createReview({
    productId: new Types.ObjectId(productId),
    customerName: dto.customerName,
    rating: dto.rating,
    reviewText: dto.reviewText,
    reviewImages: dto.reviewImages,
    adminReply: dto.adminReply,
    isVerifiedPurchase: dto.isVerifiedPurchase,
    status: dto.status,
    createdBy,
    updatedBy: createdBy,
  })
}

/**
 * Updates a review.
 */
export async function updateProductReview(
  reviewId: string,
  dto: UpdateReviewDto,
  updatedBy: string,
): Promise<ProductReviewDocument> {
  if (!Types.ObjectId.isValid(reviewId)) {
    throw new ValidationError("Invalid review ID format")
  }

  const updateData: Partial<ProductReviewDocument> = { updatedBy }
  if (dto.customerName !== undefined) updateData.customerName = dto.customerName
  if (dto.rating !== undefined) updateData.rating = dto.rating
  if (dto.reviewText !== undefined) updateData.reviewText = dto.reviewText
  if (dto.reviewImages !== undefined) updateData.reviewImages = dto.reviewImages
  if (dto.adminReply !== undefined) updateData.adminReply = dto.adminReply
  if (dto.isVerifiedPurchase !== undefined) updateData.isVerifiedPurchase = dto.isVerifiedPurchase
  if (dto.status !== undefined) updateData.status = dto.status

  const review = await updateReview(reviewId, updateData)
  if (!review) {
    throw new NotFoundError(`Review with ID '${reviewId}' not found`)
  }
  return review
}

/**
 * Deletes a review.
 */
export async function deleteProductReview(reviewId: string): Promise<ProductReviewDocument> {
  if (!Types.ObjectId.isValid(reviewId)) {
    throw new ValidationError("Invalid review ID format")
  }

  const review = await deleteReview(reviewId)
  if (!review) {
    throw new NotFoundError(`Review with ID '${reviewId}' not found`)
  }
  return review
}
