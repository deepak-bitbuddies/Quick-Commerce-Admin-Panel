import type { FastifyInstance } from "fastify"

import { requireAuth, requireRole } from "../../../../core/auth/guards.js"
import { SystemRoleCode } from "../../../../shared/enums/index.js"
import {
  createTaxRateHandler,
  listTaxRatesHandler,
  getTaxRateHandler,
  updateTaxRateHandler,
  setTaxRateStatusHandler,
  deleteTaxRateHandler,
  restoreTaxRateHandler,
  bulkDeleteTaxRatesHandler,
  bulkStatusTaxRatesHandler,
} from "./controller.js"

export async function adminTaxRatesRoutes(fastify: FastifyInstance): Promise<void> {
  const guard = [requireAuth, requireRole(SystemRoleCode.SUPER_ADMIN)]

  fastify.post("/tax-rates", { preHandler: guard }, createTaxRateHandler)
  fastify.get("/tax-rates", { preHandler: guard }, listTaxRatesHandler)

  // Bulk Actions
  fastify.post("/tax-rates/bulk-delete", { preHandler: guard }, bulkDeleteTaxRatesHandler)
  fastify.post("/tax-rates/bulk-status", { preHandler: guard }, bulkStatusTaxRatesHandler)

  fastify.get("/tax-rates/:taxRateId", { preHandler: guard }, getTaxRateHandler)
  fastify.patch("/tax-rates/:taxRateId", { preHandler: guard }, updateTaxRateHandler)
  fastify.patch(
    "/tax-rates/:taxRateId/status",
    { preHandler: guard },
    setTaxRateStatusHandler,
  )
  fastify.delete("/tax-rates/:taxRateId", { preHandler: guard }, deleteTaxRateHandler)
  fastify.post("/tax-rates/:taxRateId/restore", { preHandler: guard }, restoreTaxRateHandler)
}
