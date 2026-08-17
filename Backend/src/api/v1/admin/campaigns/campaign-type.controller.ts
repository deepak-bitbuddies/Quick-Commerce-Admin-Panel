import type { FastifyRequest, FastifyReply } from "fastify"
import { validateSchema } from "../../../../shared/validators/validate-schema.js"
import {
  createCampaignTypeSchema,
  updateCampaignTypeSchema,
  campaignTypeIdParamsSchema,
  type CreateCampaignTypeDto,
  type UpdateCampaignTypeDto,
} from "./campaign-type.dto.js"
import {
  getAllCampaignTypes,
  createCampaignType,
  updateCampaignType,
  deleteCampaignType,
} from "./campaign-type.service.js"

export async function listCampaignTypesHandler(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  const query = request.query as { deleted?: string }
  const includeDeleted = query.deleted === "true"
  const result = await getAllCampaignTypes(includeDeleted)
  reply.code(200).send({
    success: true,
    data: result,
  })
}

export async function createCampaignTypeHandler(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  const body = validateSchema(createCampaignTypeSchema, request.body)
  const result = await createCampaignType(body as CreateCampaignTypeDto)
  reply.code(201).send({
    success: true,
    message: "Campaign type created successfully",
    data: result,
  })
}

export async function updateCampaignTypeHandler(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  const params = validateSchema(campaignTypeIdParamsSchema, request.params)
  const body = validateSchema(updateCampaignTypeSchema, request.body)
  const result = await updateCampaignType(params.id, body as UpdateCampaignTypeDto)
  reply.code(200).send({
    success: true,
    message: "Campaign type updated successfully",
    data: result,
  })
}

export async function deleteCampaignTypeHandler(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  const params = validateSchema(campaignTypeIdParamsSchema, request.params)
  const result = await deleteCampaignType(params.id)
  reply.code(200).send({
    success: true,
    message: "Campaign type archived successfully",
    data: result,
  })
}

export async function restoreCampaignTypeHandler(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  const params = validateSchema(campaignTypeIdParamsSchema, request.params)
  const { restoreCampaignType } = await import("./campaign-type.service.js")
  const result = await restoreCampaignType(params.id)
  reply.code(200).send({
    success: true,
    message: "Campaign type restored successfully",
    data: result,
  })
}

export async function permanentDeleteCampaignTypeHandler(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  const params = validateSchema(campaignTypeIdParamsSchema, request.params)
  const { permanentlyDeleteCampaignType } = await import("./campaign-type.service.js")
  await permanentlyDeleteCampaignType(params.id)
  reply.code(200).send({
    success: true,
    message: "Campaign type permanently deleted successfully",
    data: { id: params.id },
  })
}
