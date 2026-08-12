import type { FastifyReply, FastifyRequest } from "fastify"

import { validateSchema } from "../../../../shared/validators/validate-schema.js"
import { sendSuccess } from "../../../../shared/helpers/http-response.js"
import { toTaxRateResponseDto } from "./mapper.js"
import { DEFAULT_PAGE_SIZE } from "./constants.js"
import {
  createTaxRateSchema,
  updateTaxRateSchema,
  listTaxRatesQuerySchema,
  taxRateIdParamsSchema,
  setStatusBodySchema,
  bulkDeleteSchema,
  bulkStatusSchema,
} from "./schema.js"
import {
  createTaxRateRecord,
  getTaxRates,
  getTaxRateById,
  updateTaxRateRecord,
  updateTaxRateActiveStatus,
  deleteTaxRateRecord,
  restoreTaxRateRecord,
  executeBulkDeleteTaxRates,
  executeBulkStatusUpdateTaxRates,
} from "./service.js"

export async function createTaxRateHandler(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  const body = validateSchema(createTaxRateSchema, request.body)
  const creator = request.user?.id || "system"
  const taxRate = await createTaxRateRecord(body, creator)
  sendSuccess(reply, toTaxRateResponseDto(taxRate), "Tax rate created successfully", 201)
}

export async function listTaxRatesHandler(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  const query = validateSchema(listTaxRatesQuerySchema, request.query)
  const { taxRates, total } = await getTaxRates(query)
  sendSuccess(reply, taxRates.map(toTaxRateResponseDto), "Tax rates fetched successfully", 200, {
    total,
    page: query.page ?? 1,
    limit: query.pageSize ?? DEFAULT_PAGE_SIZE,
  })
}

export async function getTaxRateHandler(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  const { taxRateId } = validateSchema(taxRateIdParamsSchema, request.params)
  const taxRate = await getTaxRateById(taxRateId)
  sendSuccess(reply, toTaxRateResponseDto(taxRate), "Tax rate fetched successfully")
}

export async function updateTaxRateHandler(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  const { taxRateId } = validateSchema(taxRateIdParamsSchema, request.params)
  const body = validateSchema(updateTaxRateSchema, request.body)
  const updater = request.user?.id || "system"
  const taxRate = await updateTaxRateRecord(taxRateId, body, updater)
  sendSuccess(reply, toTaxRateResponseDto(taxRate), "Tax rate updated successfully")
}

export async function setTaxRateStatusHandler(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  const { taxRateId } = validateSchema(taxRateIdParamsSchema, request.params)
  const { status } = validateSchema(setStatusBodySchema, request.body)
  const updater = request.user?.id || "system"
  const taxRate = await updateTaxRateActiveStatus(taxRateId, status, updater)
  sendSuccess(reply, toTaxRateResponseDto(taxRate), "Tax rate status updated")
}

export async function deleteTaxRateHandler(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  const { taxRateId } = validateSchema(taxRateIdParamsSchema, request.params)
  const deleter = request.user?.id || "system"
  await deleteTaxRateRecord(taxRateId, deleter)
  sendSuccess(reply, null, "Tax rate soft-deleted successfully")
}

export async function restoreTaxRateHandler(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  const { taxRateId } = validateSchema(taxRateIdParamsSchema, request.params)
  const updater = request.user?.id || "system"
  const taxRate = await restoreTaxRateRecord(taxRateId, updater)
  sendSuccess(reply, toTaxRateResponseDto(taxRate), "Tax rate restored successfully")
}

export async function bulkDeleteTaxRatesHandler(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  const payload = validateSchema(bulkDeleteSchema, request.body)
  const deleter = request.user?.id || "system"
  await executeBulkDeleteTaxRates(payload.ids, deleter)
  sendSuccess(reply, null, "Tax rates deleted successfully")
}

export async function bulkStatusTaxRatesHandler(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  const payload = validateSchema(bulkStatusSchema, request.body)
  const updater = request.user?.id || "system"
  await executeBulkStatusUpdateTaxRates(payload.ids, payload.status, updater)
  sendSuccess(reply, null, "Tax rates status updated successfully")
}
