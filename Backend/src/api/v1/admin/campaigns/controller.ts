import type { FastifyReply, FastifyRequest } from "fastify"
import {
  createCampaignRecord,
  getCampaigns,
  getCampaignById,
  updateCampaignRecord,
  setCampaignStatus,
  deleteCampaignRecord,
  restoreCampaignRecord,
  permanentDeleteCampaignRecord,
  duplicateCampaignRecord,
  getActiveCampaignsList,
  evaluateProductDiscount,
} from "./service.js"
import { toCampaignResponseDto } from "./mapper.js"
import {
  createCampaignSchema,
  updateCampaignSchema,
  patchStatusSchema,
  campaignIdParamsSchema,
  listCampaignsQuerySchema,
} from "./schema.js"
import { validateSchema } from "../../../../shared/validators/validate-schema.js"
import { sendSuccess } from "../../../../shared/helpers/http-response.js"

export async function createCampaignHandler(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  const body = validateSchema(createCampaignSchema, request.body)
  const creator = request.user?.id || "system"
  const campaign = await createCampaignRecord(body, creator)
  sendSuccess(reply, toCampaignResponseDto(campaign), "Campaign created successfully", 201)
}

export async function listCampaignsHandler(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  const query = validateSchema(listCampaignsQuerySchema, request.query)
  const { campaigns, total } = await getCampaigns(query)
  sendSuccess(reply, campaigns.map(toCampaignResponseDto), "Campaigns fetched successfully", 200, {
    total,
    page: query.page ?? 1,
    pageSize: query.limit ?? 10,
  })
}

export async function getCampaignHandler(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  const { id } = validateSchema(campaignIdParamsSchema, request.params)
  const campaign = await getCampaignById(id)
  sendSuccess(reply, toCampaignResponseDto(campaign))
}

export async function updateCampaignHandler(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  const { id } = validateSchema(campaignIdParamsSchema, request.params)
  const body = validateSchema(updateCampaignSchema, request.body)
  const updater = request.user?.id || "system"
  const campaign = await updateCampaignRecord(id, body, updater)
  sendSuccess(reply, toCampaignResponseDto(campaign), "Campaign updated successfully")
}

export async function patchCampaignStatusHandler(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  const { id } = validateSchema(campaignIdParamsSchema, request.params)
  const { status } = validateSchema(patchStatusSchema, request.body)
  const updater = request.user?.id || "system"
  const campaign = await setCampaignStatus(id, status, updater)
  sendSuccess(reply, toCampaignResponseDto(campaign), "Campaign status updated successfully")
}

export async function deleteCampaignHandler(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  const { id } = validateSchema(campaignIdParamsSchema, request.params)
  const campaign = await deleteCampaignRecord(id)
  sendSuccess(reply, toCampaignResponseDto(campaign), "Campaign soft-deleted successfully")
}

export async function restoreCampaignHandler(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  const { id } = validateSchema(campaignIdParamsSchema, request.params)
  const campaign = await restoreCampaignRecord(id)
  sendSuccess(reply, toCampaignResponseDto(campaign), "Campaign restored successfully")
}

export async function permanentDeleteCampaignHandler(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  const { id } = validateSchema(campaignIdParamsSchema, request.params)
  await permanentDeleteCampaignRecord(id)
  sendSuccess(reply, { id }, "Campaign permanently deleted successfully")
}

export async function duplicateCampaignHandler(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  const { id } = validateSchema(campaignIdParamsSchema, request.params)
  const creator = request.user?.id || "system"
  const duplicated = await duplicateCampaignRecord(id, creator)
  sendSuccess(reply, toCampaignResponseDto(duplicated), "Campaign duplicated successfully", 201)
}

export async function getActiveCampaignsHandler(
  _request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  const activeCampaigns = await getActiveCampaignsList()
  sendSuccess(reply, activeCampaigns.map(toCampaignResponseDto), "Active campaigns fetched successfully")
}

export async function evaluateDiscountHandler(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  const body = request.body as {
    productId: string
    categoryId?: string
    originalPrice: number
    quantity?: number
  }
  const result = await evaluateProductDiscount(
    body.productId,
    body.categoryId,
    body.originalPrice,
    body.quantity || 1,
  )
  sendSuccess(reply, result, "Discount evaluated successfully")
}

export async function linkOfferHandler(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  const { id } = validateSchema(campaignIdParamsSchema, request.params)
  const body = request.body as { offerId: string }
  const userId = request.user?.id || "admin"

  const { linkOfferToCampaign } = await import("./service.js")
  const updated = await linkOfferToCampaign(id, body.offerId, userId)
  sendSuccess(reply, toCampaignResponseDto(updated), "Offer linked to campaign successfully")
}

export async function unlinkOfferHandler(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  const params = request.params as { id: string; offerId: string }
  const userId = request.user?.id || "admin"

  const { unlinkOfferFromCampaign } = await import("./service.js")
  const updated = await unlinkOfferFromCampaign(params.id, params.offerId, userId)
  sendSuccess(reply, toCampaignResponseDto(updated), "Offer unlinked from campaign successfully")
}
