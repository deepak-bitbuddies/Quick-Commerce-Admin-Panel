import { Types } from "mongoose"

import {
  createFaq,
  findFaqsByProductId,
  listAllFaqs as dbListAllFaqs,
  updateFaq,
  deleteFaq,
  type FaqWithProductName,
} from "./faq-repository.js"
import type { ProductFaqDocument } from "./faq-model.js"
import type { CreateFaqDto, UpdateFaqDto } from "./dto.js"
import { NotFoundError, ValidationError } from "../../../../shared/errors/index.js"

/**
 * Lists every FAQ across all products (admin-wide view).
 */
export async function getAllFaqs(): Promise<FaqWithProductName[]> {
  return dbListAllFaqs()
}

/**
 * Lists FAQs belonging to a single Product.
 */
export async function getProductFaqs(productId: string): Promise<ProductFaqDocument[]> {
  if (!Types.ObjectId.isValid(productId)) {
    throw new ValidationError("Invalid product ID format")
  }
  return findFaqsByProductId(productId)
}

/**
 * Creates a FAQ for a Product.
 */
export async function createProductFaq(
  productId: string,
  dto: CreateFaqDto,
  createdBy: string,
): Promise<ProductFaqDocument> {
  if (!Types.ObjectId.isValid(productId)) {
    throw new ValidationError("Invalid product ID format")
  }

  return createFaq({
    productId: new Types.ObjectId(productId),
    question: dto.question,
    answer: dto.answer,
    sortOrder: dto.sortOrder,
    status: dto.status,
    createdBy,
    updatedBy: createdBy,
  })
}

/**
 * Updates a FAQ.
 */
export async function updateProductFaq(
  faqId: string,
  dto: UpdateFaqDto,
  updatedBy: string,
): Promise<ProductFaqDocument> {
  if (!Types.ObjectId.isValid(faqId)) {
    throw new ValidationError("Invalid FAQ ID format")
  }

  const updateData: Partial<ProductFaqDocument> = { updatedBy }
  if (dto.question !== undefined) updateData.question = dto.question
  if (dto.answer !== undefined) updateData.answer = dto.answer
  if (dto.sortOrder !== undefined) updateData.sortOrder = dto.sortOrder
  if (dto.status !== undefined) updateData.status = dto.status

  const faq = await updateFaq(faqId, updateData)
  if (!faq) {
    throw new NotFoundError(`FAQ with ID '${faqId}' not found`)
  }
  return faq
}

/**
 * Deletes a FAQ.
 */
export async function deleteProductFaq(faqId: string): Promise<ProductFaqDocument> {
  if (!Types.ObjectId.isValid(faqId)) {
    throw new ValidationError("Invalid FAQ ID format")
  }

  const faq = await deleteFaq(faqId)
  if (!faq) {
    throw new NotFoundError(`FAQ with ID '${faqId}' not found`)
  }
  return faq
}
