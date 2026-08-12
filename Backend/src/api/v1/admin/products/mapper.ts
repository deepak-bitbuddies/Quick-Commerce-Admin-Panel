import type { ProductDocument, VariantDocument, StockTransactionDocument } from "./model.js"
import type { ProductResponseDto, VariantResponseDto, StockTransactionResponseDto, FaqResponseDto, ReviewResponseDto } from "./dto.js"
import type { ProductFaqDocument } from "./faq-model.js"
import type { ProductReviewDocument } from "./review-model.js"
import { FoodType, ProductFaqStatus, ProductReviewStatus } from "./enums.js"

/**
 * Maps a Mongoose Variant document to the public response shape.
 * Leverages the parent product as a fallback context for image assets.
 */
export function toVariantResponseDto(
  variant: VariantDocument,
  parentProduct?: { primaryImage?: string; galleryImages?: string[] },
): VariantResponseDto {
  return {
    id: String(variant._id),
    productId: String(variant.productId),
    name: variant.name,
    unit: variant.unit,
    unitValue: variant.unitValue,
    sku: variant.sku,
    mrp: variant.mrp,
    sellingPrice: variant.sellingPrice,
    offerPrice: variant.offerPrice ?? undefined,
    costPrice: variant.costPrice,

    // Primary & Gallery Fallback
    primaryImage: variant.primaryImage || parentProduct?.primaryImage || undefined,
    galleryImages: (variant.galleryImages && variant.galleryImages.length > 0)
      ? variant.galleryImages
      : (parentProduct?.galleryImages || []),

    inventory: {
      availableStock: variant.inventory?.availableStock ?? 0,
      appStock: variant.inventory?.appStock ?? 0,
      localStock: variant.inventory?.localStock ?? 0,
      minStock: variant.inventory?.minStock ?? 0,
      reorderLevel: variant.inventory?.reorderLevel ?? 0,
      reservedStock: variant.inventory?.reservedStock ?? 0,
    },
    sortOrder: variant.sortOrder ?? 0,
    isDefault: variant.isDefault ?? false,
    availability: variant.availability,
    status: variant.status,
    isDeleted: variant.isDeleted ?? false,
    createdAt: variant.createdAt,
    updatedAt: variant.updatedAt,
    createdBy: variant.createdBy,
    updatedBy: variant.updatedBy,
  }
}

/**
 * Maps a Mongoose Product document (with optional populated/attached variants)
 * to the public response shape.
 */
export function toProductResponseDto(
  product: ProductDocument,
  variants?: VariantDocument[],
): ProductResponseDto {
  return {
    id: String(product._id),
    productType: product.productType,
    name: product.name,
    description: product.description ?? undefined,
    categoryId: product.categoryId,
    subCategoryId: product.subCategoryId ?? undefined,
    brandId: String(product.brandId),
    taxId: String(product.taxId),
    badgeIds: (product.badgeIds || []).map(String),
    primaryImage: product.primaryImage ?? undefined,
    galleryImages: product.galleryImages || [],
    tags: product.tags || [],
    seo: {
      metaTitle: product.seo?.metaTitle ?? undefined,
      metaDescription: product.seo?.metaDescription ?? undefined,
      slug: product.seo?.slug,
      keywords: product.seo?.keywords || [],
    },
    sortOrder: product.sortOrder ?? 0,
    availability: product.availability,
    status: product.status,
    variants: variants
      ? variants.map((v) => toVariantResponseDto(v, product))
      : undefined,
    createdAt: product.createdAt,
    updatedAt: product.updatedAt,
    createdBy: product.createdBy,
    updatedBy: product.updatedBy,
    fssaiLicenseNo: product.fssaiLicenseNo ?? undefined,
    foodType: product.foodType ?? FoodType.NOT_APPLICABLE,
    isReturnable: product.isReturnable ?? false,
    isCancelable: product.isCancelable ?? true,
    isCodAllowed: product.isCodAllowed ?? true,
  }
}

/**
 * Maps a Mongoose StockTransaction document to the public response shape.
 */
export function toStockTransactionResponseDto(tx: StockTransactionDocument): StockTransactionResponseDto {
  return {
    id: String(tx._id),
    variantId: String(tx.variantId),
    type: tx.type,
    qtyChanged: tx.qtyChanged,
    previousStock: tx.previousStock,
    newStock: tx.newStock,
    reason: tx.reason ?? undefined,
    reference: tx.reference ?? undefined,
    createdBy: tx.createdBy,
    updatedBy: tx.updatedBy,
    createdAt: tx.createdAt,
    updatedAt: tx.updatedAt,
  }
}

/**
 * Maps a Mongoose ProductFaq document to the public response shape.
 * `productName` is only populated by the cross-product admin listing.
 */
export function toFaqResponseDto(
  faq: ProductFaqDocument,
  productName?: string,
): FaqResponseDto {
  return {
    id: String(faq._id),
    productId: String(faq.productId),
    productName: productName ?? undefined,
    question: faq.question,
    answer: faq.answer,
    sortOrder: faq.sortOrder ?? 0,
    status: faq.status ?? ProductFaqStatus.ACTIVE,
    createdAt: faq.createdAt,
    updatedAt: faq.updatedAt,
    createdBy: faq.createdBy,
    updatedBy: faq.updatedBy,
  }
}

/**
 * Maps a Mongoose ProductReview document to the public response shape.
 * `productName` is only populated by the cross-product admin listing.
 */
export function toReviewResponseDto(
  review: ProductReviewDocument,
  productName?: string,
): ReviewResponseDto {
  return {
    id: String(review._id),
    productId: String(review.productId),
    productName: productName ?? undefined,
    customerName: review.customerName,
    rating: review.rating,
    reviewText: review.reviewText ?? "",
    reviewImages: review.reviewImages ?? [],
    adminReply: review.adminReply || undefined,
    isVerifiedPurchase: review.isVerifiedPurchase ?? false,
    status: review.status ?? ProductReviewStatus.APPROVED,
    createdAt: review.createdAt,
    updatedAt: review.updatedAt,
    createdBy: review.createdBy,
    updatedBy: review.updatedBy,
  }
}
