import { Types } from "mongoose"

import { ProductFaqModel, type ProductFaqDocument } from "./faq-model.js"

export interface CreateFaqInput {
  productId: Types.ObjectId
  question: string
  answer: string
  sortOrder?: number
  status?: string
  createdBy: string
  updatedBy: string
}

/** A FAQ row joined with its parent product's name — used for the
 * cross-product admin listing where the product context isn't implied. */
export interface FaqWithProductName extends ProductFaqDocument {
  productName?: string
}

/**
 * Creates a Product FAQ.
 */
export async function createFaq(data: CreateFaqInput): Promise<ProductFaqDocument> {
  const faq = new ProductFaqModel(data)
  await faq.save()
  return faq.toObject() as ProductFaqDocument
}

/**
 * Finds a FAQ by ID.
 */
export async function findFaqById(id: string | Types.ObjectId): Promise<ProductFaqDocument | null> {
  const doc = await ProductFaqModel.findById(id)
  return doc ? (doc.toObject() as ProductFaqDocument) : null
}

/**
 * Lists all FAQs belonging to a single Product.
 */
export async function findFaqsByProductId(productId: string | Types.ObjectId): Promise<ProductFaqDocument[]> {
  const docs = await ProductFaqModel.find({ productId: new Types.ObjectId(productId) })
    .sort({ sortOrder: 1, createdAt: -1 })
    .lean()
    .exec()
  return docs as ProductFaqDocument[]
}

/**
 * Lists every FAQ across all products, joined with the owning product's
 * name for display context (admin-wide FAQ management view).
 */
export async function listAllFaqs(): Promise<FaqWithProductName[]> {
  const docs = await ProductFaqModel.aggregate([
    { $sort: { sortOrder: 1, createdAt: -1 } },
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
  return docs as FaqWithProductName[]
}

/**
 * Updates a FAQ by ID.
 */
export async function updateFaq(
  id: string | Types.ObjectId,
  data: Partial<ProductFaqDocument>,
): Promise<ProductFaqDocument | null> {
  const doc = await ProductFaqModel.findByIdAndUpdate(id, { $set: data }, { new: true })
  return doc ? (doc.toObject() as ProductFaqDocument) : null
}

/**
 * Deletes a FAQ by ID.
 */
export async function deleteFaq(id: string | Types.ObjectId): Promise<ProductFaqDocument | null> {
  const doc = await ProductFaqModel.findByIdAndDelete(id)
  return doc ? (doc.toObject() as ProductFaqDocument) : null
}
