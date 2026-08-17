import type { FastifyInstance } from "fastify"
import {
  createCampaignHandler,
  listCampaignsHandler,
  getCampaignHandler,
  updateCampaignHandler,
  patchCampaignStatusHandler,
  deleteCampaignHandler,
  restoreCampaignHandler,
  permanentDeleteCampaignHandler,
  duplicateCampaignHandler,
  getActiveCampaignsHandler,
  evaluateDiscountHandler,
} from "./controller.js"
import { requireAuth, requireRole } from "../../../../core/auth/guards.js"
import { SystemRoleCode } from "../../../../shared/enums/index.js"

export async function adminCampaignsRoutes(fastify: FastifyInstance): Promise<void> {
  const guard = [requireAuth, requireRole(SystemRoleCode.SUPER_ADMIN)]

  fastify.post("/campaigns", { preHandler: guard }, createCampaignHandler)
  fastify.get("/campaigns", { preHandler: guard }, listCampaignsHandler)
  fastify.get("/campaigns/:id", { preHandler: guard }, getCampaignHandler)
  fastify.put("/campaigns/:id", { preHandler: guard }, updateCampaignHandler)
  fastify.patch("/campaigns/:id/status", { preHandler: guard }, patchCampaignStatusHandler)
  fastify.delete("/campaigns/:id", { preHandler: guard }, deleteCampaignHandler)
  fastify.post("/campaigns/:id/restore", { preHandler: guard }, restoreCampaignHandler)
  fastify.delete("/campaigns/:id/permanent", { preHandler: guard }, permanentDeleteCampaignHandler)
  fastify.post("/campaigns/:id/duplicate", { preHandler: guard }, duplicateCampaignHandler)
  fastify.post("/campaigns/evaluate-discount", { preHandler: guard }, evaluateDiscountHandler)

  // Campaign ↔ Offer Linking
  const { linkOfferHandler, unlinkOfferHandler } = await import("./controller.js")
  fastify.post("/campaigns/:id/offers/link", { preHandler: guard }, linkOfferHandler)
  fastify.delete("/campaigns/:id/offers/:offerId/unlink", { preHandler: guard }, unlinkOfferHandler)

  // Campaign Types CRUD
  const { campaignTypeAdminRoutes } = await import("./campaign-type.routes.js")
  await campaignTypeAdminRoutes(fastify)
}

export async function publicCampaignsRoutes(fastify: FastifyInstance): Promise<void> {
  fastify.get("/campaigns/active", getActiveCampaignsHandler)
}
