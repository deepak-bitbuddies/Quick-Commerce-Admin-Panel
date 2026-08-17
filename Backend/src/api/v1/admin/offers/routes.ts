import type { FastifyInstance } from "fastify"
import {
  createOfferHandler,
  listOffersHandler,
  getOfferHandler,
  updateOfferHandler,
  patchOfferStatusHandler,
  deleteOfferHandler,
  restoreOfferHandler,
  permanentDeleteOfferHandler,
} from "./controller.js"
import { requireAuth, requireRole } from "../../../../core/auth/guards.js"
import { SystemRoleCode } from "../../../../shared/enums/index.js"

export async function adminOffersRoutes(fastify: FastifyInstance): Promise<void> {
  const guard = [requireAuth, requireRole(SystemRoleCode.SUPER_ADMIN)]

  fastify.post("/offers", { preHandler: guard }, createOfferHandler)
  fastify.get("/offers", { preHandler: guard }, listOffersHandler)
  fastify.get("/offers/:id", { preHandler: guard }, getOfferHandler)
  fastify.put("/offers/:id", { preHandler: guard }, updateOfferHandler)
  fastify.patch("/offers/:id/status", { preHandler: guard }, patchOfferStatusHandler)
  fastify.delete("/offers/:id", { preHandler: guard }, deleteOfferHandler)
  fastify.post("/offers/:id/restore", { preHandler: guard }, restoreOfferHandler)
  fastify.delete("/offers/:id/permanent", { preHandler: guard }, permanentDeleteOfferHandler)
}
