import type { FastifyInstance } from "fastify"

import { adminTaxRatesRoutes } from "./routes.js"

export async function taxRatesRoutes(fastify: FastifyInstance): Promise<void> {
  await fastify.register(adminTaxRatesRoutes)
}
export { TaxRateModel, type TaxRateDocument } from "./model.js"
export { findTaxRateById } from "./repository.js"
export { toTaxRateResponseDto } from "./mapper.js"
export type { TaxRateResponseDto } from "./dto.js"
export { TaxRateStatus } from "./enums.js"
