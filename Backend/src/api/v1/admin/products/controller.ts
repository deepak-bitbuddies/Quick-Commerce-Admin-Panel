import type { FastifyReply, FastifyRequest } from "fastify"
import { ProductStatus } from "./enums.js"

import {
  createProduct,
  listProducts,
  getProductById,
  updateProduct,
  deleteProduct,
  duplicateProduct,
  addVariant,
  updateVariant,
  deleteVariant,
  permanentlyDeleteVariant,
  duplicateVariant,
  syncStockFromCsv,
  adjustVariantStock,
  transferVariantStock,
  getStockHistory,
  getVariantById,
  restoreProduct,
  permanentlyDeleteProduct,
  getProductsStats,
  getPublicProductById,
} from "./service.js"
import {
  getAllFaqs,
  getProductFaqs,
  createProductFaq,
  updateProductFaq,
  deleteProductFaq,
} from "./faq-service.js"
import {
  getAllReviews,
  getProductReviews,
  createProductReview,
  updateProductReview,
  deleteProductReview,
} from "./review-service.js"
import { toProductResponseDto, toVariantResponseDto, toStockTransactionResponseDto, toFaqResponseDto, toReviewResponseDto } from "./mapper.js"
import {
  createProductSchema,
  updateProductSchema,
  listProductsQuerySchema,
  productIdParamsSchema,
  createVariantSchema,
  updateVariantSchema,
  variantIdParamsSchema,
  addVariantParamsSchema,
  syncStockSchema,
  adjustStockBodySchema,
  transferStockBodySchema,
  transferStockQuerySchema,
  adjustStockParamsSchema,
  stockHistoryParamsSchema,
  createFaqSchema,
  updateFaqSchema,
  faqIdParamsSchema,
  createReviewSchema,
  updateReviewSchema,
  reviewIdParamsSchema,
} from "./schema.js"
import { validateSchema } from "../../../../shared/validators/validate-schema.js"
import { sendSuccess } from "../../../../shared/helpers/http-response.js"

export async function createProductHandler(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  const body = validateSchema(createProductSchema, request.body)
  const creator = request.user?.id || "system"
  const result = await createProduct(body, creator)

  sendSuccess(
    reply,
    toProductResponseDto(result.product, result.variants),
    "Product and variants created successfully",
    201,
  )
}

export async function listProductsHandler(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  const query = validateSchema(listProductsQuerySchema, request.query)
  const result = await listProducts(query)

  const mappedProducts = result.products.map((p) => toProductResponseDto(p, p.variants))

  sendSuccess(
    reply,
    mappedProducts,
    "Products fetched successfully",
    200,
    {
      total: result.total,
      page: result.page,
      limit: result.limit,
      pageSize: result.pageSize ?? result.limit,
    },
  )
}

export async function getProductHandler(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  const { productId } = validateSchema(productIdParamsSchema, request.params)
  const result = await getProductById(productId)

  sendSuccess(
    reply,
    toProductResponseDto(result.product, result.variants),
    "Product details fetched successfully",
  )
}

export async function updateProductHandler(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  const { productId } = validateSchema(productIdParamsSchema, request.params)
  const body = validateSchema(updateProductSchema, request.body)
  const updater = request.user?.id || "system"
  const updatedProduct = await updateProduct(productId, body, updater)

  sendSuccess(reply, toProductResponseDto(updatedProduct), "Product updated successfully")
}

export async function deleteProductHandler(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  const { productId } = validateSchema(productIdParamsSchema, request.params)
  const { reason } = (request.query as { reason?: string }) || {}
  const deleter = request.user?.id || "system"

  await deleteProduct(productId, deleter, reason)

  sendSuccess(reply, null, "Product and variants soft-deleted successfully")
}

export async function duplicateProductHandler(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  const { productId } = validateSchema(productIdParamsSchema, request.params)
  const creator = request.user?.id || "system"
  const result = await duplicateProduct(productId, creator)

  sendSuccess(
    reply,
    toProductResponseDto(result.product, result.variants),
    "Product duplicated successfully",
    201,
  )
}

export async function addVariantHandler(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  const { id: productId } = validateSchema(addVariantParamsSchema, request.params)
  const body = validateSchema(createVariantSchema, request.body)
  const creator = request.user?.id || "system"

  const variant = await addVariant(productId, body, creator)

  sendSuccess(reply, toVariantResponseDto(variant), "Variant added successfully", 201)
}

export async function updateVariantHandler(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  const { variantId } = validateSchema(variantIdParamsSchema, request.params)
  const body = validateSchema(updateVariantSchema, request.body)
  const updater = request.user?.id || "system"

  const variant = await updateVariant(variantId, body, updater)

  sendSuccess(reply, toVariantResponseDto(variant), "Variant updated successfully")
}

export async function deleteVariantHandler(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  const { variantId } = validateSchema(variantIdParamsSchema, request.params)
  const { permanent } = request.query as { permanent?: string | boolean }

  const isPermanent = permanent === "true" || permanent === true

  if (isPermanent) {
    await permanentlyDeleteVariant(variantId)
    sendSuccess(reply, null, "Variant permanently deleted successfully")
  } else {
    await deleteVariant(variantId)
    sendSuccess(reply, null, "Variant soft-deleted successfully")
  }
}

export async function duplicateVariantHandler(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  const { variantId } = validateSchema(variantIdParamsSchema, request.params)
  const creator = request.user?.id || "system"
  const variant = await duplicateVariant(variantId, creator)

  sendSuccess(reply, toVariantResponseDto(variant), "Variant duplicated successfully", 201)
}

export async function syncStockHandler(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  const { csvText } = validateSchema(syncStockSchema, request.body)
  const updater = request.user?.id || "system"
  const result = await syncStockFromCsv(csvText, updater)

  sendSuccess(reply, result, "Stock synchronized successfully")
}

export async function adjustStockHandler(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  const { variantId } = validateSchema(adjustStockParamsSchema, request.params)
  const body = validateSchema(adjustStockBodySchema, request.body)
  const creator = request.user?.id || "system"

  const updatedVariant = await adjustVariantStock(variantId, body, creator)

  sendSuccess(reply, toVariantResponseDto(updatedVariant), "Stock adjusted successfully")
}

export async function transferStockHandler(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  const { variantId } = validateSchema(adjustStockParamsSchema, request.params)
  const body = validateSchema(transferStockBodySchema, request.body)
  const { direction } = validateSchema(transferStockQuerySchema, request.query)
  const creator = request.user?.id || "system"

  const updatedVariant = await transferVariantStock(
    variantId,
    body.qty,
    direction,
    body.reason || "",
    body.reference || "",
    creator,
  )

  sendSuccess(reply, toVariantResponseDto(updatedVariant), "Stock transferred successfully")
}

export async function getStockHistoryHandler(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  const { variantId } = validateSchema(stockHistoryParamsSchema, request.params)
  const history = await getStockHistory(variantId)

  sendSuccess(reply, history.map(toStockTransactionResponseDto), "Stock history fetched successfully")
}

export async function exportStockHistoryHandler(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  const { variantId } = validateSchema(stockHistoryParamsSchema, request.params)
  const history = await getStockHistory(variantId)

  // Build CSV Content
  const headers = ["Timestamp", "Transaction Type", "Qty Changed", "Previous Stock", "New Stock", "Reason", "Reference", "Created By"]
  const rows = history.map((tx) => [
    new Date(tx.createdAt).toISOString(),
    tx.type,
    tx.qtyChanged.toString(),
    tx.previousStock.toString(),
    tx.newStock.toString(),
    tx.reason || "",
    tx.reference || "",
    tx.createdBy,
  ])

  const csvContent = [
    headers.join(","),
    ...rows.map(r => r.map(cell => `"${cell.replace(/"/g, '""')}"`).join(","))
  ].join("\n")

  reply
    .header("Content-Type", "text/csv")
    .header("Content-Disposition", `attachment; filename="stock-history-${variantId}.csv"`)
    .send(csvContent)
}

export async function getVariantHandler(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  const { variantId } = validateSchema(adjustStockParamsSchema, request.params)
  const variant = await getVariantById(variantId)
  const product = await getProductById(String(variant.productId))

  sendSuccess(reply, {
    variant: toVariantResponseDto(variant, product.product),
    product: product ? toProductResponseDto(product.product, product.variants) : null,
  }, "Variant details retrieved successfully")
}

// --- Product FAQs Handlers ---

export async function listAllFaqsHandler(
  _request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  const faqs = await getAllFaqs()
  sendSuccess(reply, faqs.map((faq) => toFaqResponseDto(faq, faq.productName)), "All product FAQs retrieved successfully")
}

export async function listProductFaqsHandler(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  const { productId } = validateSchema(productIdParamsSchema, request.params)
  const faqs = await getProductFaqs(productId)
  sendSuccess(reply, faqs.map((faq) => toFaqResponseDto(faq)), "Product FAQs retrieved successfully")
}

export async function createProductFaqHandler(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  const { productId } = validateSchema(productIdParamsSchema, request.params)
  const body = validateSchema(createFaqSchema, request.body)
  const creator = request.user?.id || "system"

  const faq = await createProductFaq(productId, body, creator)

  sendSuccess(reply, toFaqResponseDto(faq), "Product FAQ created successfully")
}

export async function updateProductFaqHandler(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  const { faqId } = validateSchema(faqIdParamsSchema, request.params)
  const body = validateSchema(updateFaqSchema, request.body)
  const updater = request.user?.id || "system"

  const faq = await updateProductFaq(faqId, body, updater)

  sendSuccess(reply, toFaqResponseDto(faq), "Product FAQ updated successfully")
}

export async function deleteProductFaqHandler(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  const { faqId } = validateSchema(faqIdParamsSchema, request.params)

  const faq = await deleteProductFaq(faqId)

  sendSuccess(reply, toFaqResponseDto(faq), "Product FAQ deleted successfully")
}

// --- Product Reviews Handlers ---

export async function listAllReviewsHandler(
  _request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  const reviews = await getAllReviews()
  sendSuccess(reply, reviews.map((review) => toReviewResponseDto(review, review.productName)), "All product reviews retrieved successfully")
}

export async function listProductReviewsHandler(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  const { productId } = validateSchema(productIdParamsSchema, request.params)
  const reviews = await getProductReviews(productId)
  sendSuccess(reply, reviews.map((review) => toReviewResponseDto(review)), "Product reviews retrieved successfully")
}

export async function createProductReviewHandler(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  const { productId } = validateSchema(productIdParamsSchema, request.params)
  const body = validateSchema(createReviewSchema, request.body)
  const creator = request.user?.id || "system"

  const review = await createProductReview(productId, body, creator)

  sendSuccess(reply, toReviewResponseDto(review), "Product review created successfully")
}

export async function updateProductReviewHandler(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  const { reviewId } = validateSchema(reviewIdParamsSchema, request.params)
  const body = validateSchema(updateReviewSchema, request.body)
  const updater = request.user?.id || "system"

  const review = await updateProductReview(reviewId, body, updater)

  sendSuccess(reply, toReviewResponseDto(review), "Product review updated successfully")
}

export async function deleteProductReviewHandler(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  const { reviewId } = validateSchema(reviewIdParamsSchema, request.params)

  const review = await deleteProductReview(reviewId)

  sendSuccess(reply, toReviewResponseDto(review), "Product review deleted successfully")
}

export async function getProductsStatsHandler(
  _request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  const stats = await getProductsStats()
  sendSuccess(reply, stats, "Products statistics fetched successfully")
}

export async function listPublicProductsHandler(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  const query = validateSchema(listProductsQuerySchema, request.query)
  // Force customer visibility: only active & not deleted
  query.status = ProductStatus.ACTIVE
  const result = await listProducts(query)

  const mappedProducts = result.products.map((p) => toProductResponseDto(p, p.variants))

  sendSuccess(
    reply,
    mappedProducts,
    "Public products fetched successfully",
    200,
    {
      total: result.total,
      page: result.page,
      limit: result.limit,
      pageSize: result.pageSize ?? result.limit,
    },
  )
}

export async function getPublicProductHandler(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  const { productId } = validateSchema(productIdParamsSchema, request.params)
  const result = await getPublicProductById(productId)

  sendSuccess(
    reply,
    toProductResponseDto(result.product, result.variants),
    "Public product details fetched successfully",
  )
}

export async function restoreProductHandler(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  const { productId } = validateSchema(productIdParamsSchema, request.params)
  await restoreProduct(productId)
  sendSuccess(reply, null, "Product restored successfully", 200)
}

export async function permanentlyDeleteProductHandler(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  const { productId } = validateSchema(productIdParamsSchema, request.params)
  await permanentlyDeleteProduct(productId)
  sendSuccess(reply, null, "Product permanently deleted successfully", 200)
}
