import type { FastifyInstance } from "fastify"
import {
  listCampaignTypesHandler,
  createCampaignTypeHandler,
  updateCampaignTypeHandler,
  deleteCampaignTypeHandler,
  restoreCampaignTypeHandler,
  permanentDeleteCampaignTypeHandler,
} from "./campaign-type.controller.js"

import { requireAuth, requireRole } from "../../../../core/auth/guards.js"
import { SystemRoleCode } from "../../../../shared/enums/index.js"

export async function campaignTypeAdminRoutes(fastify: FastifyInstance): Promise<void> {
  const guard = [requireAuth, requireRole(SystemRoleCode.SUPER_ADMIN)]

  fastify.get("/campaign-types", { preHandler: guard }, listCampaignTypesHandler)
  fastify.post("/campaign-types", { preHandler: guard }, createCampaignTypeHandler)
  fastify.put("/campaign-types/:id", { preHandler: guard }, updateCampaignTypeHandler)
  fastify.delete("/campaign-types/:id", { preHandler: guard }, deleteCampaignTypeHandler)
  fastify.post("/campaign-types/:id/restore", { preHandler: guard }, restoreCampaignTypeHandler)
  fastify.delete("/campaign-types/:id/permanent", { preHandler: guard }, permanentDeleteCampaignTypeHandler)
}
