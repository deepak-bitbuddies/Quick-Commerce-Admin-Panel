import type { FastifyRequest, FastifyReply } from "fastify"
import { validateSchema } from "../../../../shared/validators/validate-schema.js"
import {
  createOfferSchema,
  updateOfferSchema,
  patchOfferStatusSchema,
  offerIdParamsSchema,
  listOffersQuerySchema,
  type CreateOfferDto,
  type UpdateOfferDto,
  type OfferListQueryDto,
} from "./dto.js"
import {
  createOffer,
  getOfferById,
  getOffers,
  updateOffer,
  setOfferStatus,
  deleteOffer,
  restoreOffer,
  permanentlyDeleteOffer,
} from "./service.js"
import { CampaignStatus } from "../campaigns/enums.js"

export async function createOfferHandler(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  const body = validateSchema(createOfferSchema, request.body)
  const userId = request.user?.id || "admin"

  const result = await createOffer(body as CreateOfferDto, userId)
  reply.code(201).send({
    success: true,
    message: "Offer created successfully",
    data: result,
  })
}

export async function listOffersHandler(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  const query = validateSchema(listOffersQuerySchema, request.query)
  const result = await getOffers(query as OfferListQueryDto)

  reply.code(200).send({
    success: true,
    data: result.offers,
    total: result.total,
    page: result.page,
    limit: result.limit,
    totalPages: result.totalPages,
  })
}

export async function getOfferHandler(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  const params = validateSchema(offerIdParamsSchema, request.params)
  const result = await getOfferById(params.id)

  reply.code(200).send({
    success: true,
    data: result,
  })
}

export async function updateOfferHandler(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  const params = validateSchema(offerIdParamsSchema, request.params)
  const body = validateSchema(updateOfferSchema, request.body)
  const userId = request.user?.id || "admin"

  const result = await updateOffer(params.id, body as UpdateOfferDto, userId)
  reply.code(200).send({
    success: true,
    message: "Offer updated successfully",
    data: result,
  })
}

export async function patchOfferStatusHandler(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  const params = validateSchema(offerIdParamsSchema, request.params)
  const body = validateSchema(patchOfferStatusSchema, request.body)
  const userId = request.user?.id || "admin"

  const result = await setOfferStatus(params.id, body.status as CampaignStatus, userId)
  reply.code(200).send({
    success: true,
    message: "Offer status updated successfully",
    data: result,
  })
}

export async function deleteOfferHandler(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  const params = validateSchema(offerIdParamsSchema, request.params)
  const result = await deleteOffer(params.id)

  reply.code(200).send({
    success: true,
    message: "Offer soft-deleted successfully",
    data: result,
  })
}

export async function restoreOfferHandler(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  const params = validateSchema(offerIdParamsSchema, request.params)
  const result = await restoreOffer(params.id)

  reply.code(200).send({
    success: true,
    message: "Offer restored successfully",
    data: result,
  })
}

export async function permanentDeleteOfferHandler(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  const params = validateSchema(offerIdParamsSchema, request.params)
  await permanentlyDeleteOffer(params.id)

  reply.code(200).send({
    success: true,
    message: "Offer permanently deleted successfully",
    data: { id: params.id },
  })
}
